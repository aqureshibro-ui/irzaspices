import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  customerEvents,
  customers,
  offers,
  orderEvents,
  orderItems,
  orders,
  products,
  productVariants,
  storeSettings,
  type Offer,
} from "@/lib/db/schema";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { bestAutomaticOffer, computeOffer, isOfferLive } from "@/lib/offers";

const lineSchema = z.object({
  slug: z.string().min(1),
  variantKey: z.string().nullable().default(null),
  name: z.string().min(1).max(200),
  image: z.string().max(500),
  price: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
});

const bodySchema = z.object({
  locale: z.enum(["en", "ur"]).default("en"),
  customerName: z.string().min(2).max(120),
  phone: z
    .string()
    .regex(/^(\+?92|0)?3\d{9}$/, "Enter a valid Pakistani mobile number"),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(80),
  province: z.string().min(2).max(80),
  postalCode: z.string().max(12).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
  sessionId: z.string().max(120).optional(),
  offerCode: z.string().max(40).optional().or(z.literal("")),
  items: z.array(lineSchema).min(1).max(50),
});

const FREE_THRESHOLD = Number(process.env.FREE_SHIPPING_THRESHOLD ?? 3000);
const SHIPPING_FEE = Number(process.env.SHIPPING_FEE ?? 250);

async function nextOrderCode(): Promise<string> {
  const rows = await db.select({ code: orders.code }).from(orders);
  let max = 1000;
  for (const row of rows) {
    const value = Number(row.code.replace(/\D/g, ""));
    if (Number.isFinite(value) && value > max) max = value;
  }
  return `IRZA-${max + 1}`;
}

/** Create a COD order. Server-side price verification against the DB. */
export async function POST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_";
      (fieldErrors[key] ??= []).push(issue.message);
    }
    return NextResponse.json(
      { error: "Validation failed", issues: fieldErrors },
      { status: 400 }
    );
  }
  const body = parsed.data;

  // Verify each line against the catalog (never trust client prices).
  let subtotal = 0;
  const verified: Array<{
    productId: number | null;
    variantId: number | null;
    slug: string;
    name: { en: string; ur?: string };
    image: string;
    variantKey: string | null;
    variantLabel: { en: string } | null;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  for (const line of body.items) {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.slug, line.slug))
      .limit(1);

    if (!product || product.status !== "active") {
      return NextResponse.json(
        { error: `Product not available: ${line.slug}` },
        { status: 409 }
      );
    }
    if (product.stock < line.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${line.slug}` },
        { status: 409 }
      );
    }

    let unitPrice = product.price;
    let variantLabel: { en: string } | null = null;
    let variantId: number | null = null;

    if (line.variantKey) {
      const [variant] = await db
        .select()
        .from(productVariants)
        .where(
          sql`${productVariants.productId} = ${product.id} AND ${productVariants.key} = ${line.variantKey}`
        )
        .limit(1);
      if (variant) {
        unitPrice = variant.price ?? product.price;
        variantLabel = { en: variant.label.en };
        variantId = variant.id;
        if (variant.stock < line.quantity) {
          return NextResponse.json(
            {
              error: `Only ${variant.stock} × ${line.variantKey} of ${line.slug} left`,
            },
            { status: 409 }
          );
        }
      }
    }

    const lineTotal = unitPrice * line.quantity;
    subtotal += lineTotal;

    const variantShot = line.variantKey
      ? (product.variantImages?.[line.variantKey]?.[0] ?? null)
      : null;

    verified.push({
      productId: product.id,
      variantId,
      slug: product.slug,
      name: product.name,
      image: variantShot ?? product.images[0] ?? line.image,
      variantKey: line.variantKey,
      variantLabel,
      unitPrice,
      quantity: line.quantity,
      lineTotal,
    });
  }

  // Shipping rules are admin-editable; env values remain the fallback.
  const [settings] = await db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1);
  const freeThreshold = settings?.freeShippingThreshold ?? FREE_THRESHOLD;
  const baseShipping = settings?.shippingFee ?? SHIPPING_FEE;
  let shippingFee = subtotal >= freeThreshold ? 0 : baseShipping;

  // Resolve the offer: an explicit code, otherwise the best automatic one.
  const offerContext = {
    subtotal,
    shippingFee,
    lines: verified.map((line) => ({
      productId: line.productId ?? undefined,
      price: line.unitPrice,
      quantity: line.quantity,
    })),
  };
  let appliedOffer: Offer | null = null;
  if (body.offerCode) {
    const wanted = body.offerCode.trim().toUpperCase();
    const [candidate] = await db.select().from(offers).where(eq(offers.code, wanted)).limit(1);
    if (!candidate) {
      return NextResponse.json({ error: "That offer code is not valid." }, { status: 400 });
    }
    if (!isOfferLive(candidate)) {
      return NextResponse.json({ error: "That offer has ended." }, { status: 400 });
    }
    if (subtotal < candidate.minSubtotal) {
      return NextResponse.json(
        { error: `This offer needs a minimum order of ${formatPrice(candidate.minSubtotal)}.` },
        { status: 400 }
      );
    }
    appliedOffer = candidate;
  } else {
    const automatic = await db.select().from(offers).where(eq(offers.status, "active"));
    appliedOffer = bestAutomaticOffer(automatic, offerContext);
  }

  let discountTotal = 0;
  let offerTitle = "";
  if (appliedOffer) {
    const result = computeOffer(appliedOffer, offerContext);
    if (appliedOffer.code && result.discount === 0 && !result.freeShipping) {
      return NextResponse.json(
        { error: "Your cart does not qualify for this offer yet." },
        { status: 400 }
      );
    }
    discountTotal = result.discount;
    offerTitle = appliedOffer.title;
    if (result.freeShipping) shippingFee = 0;
  }

  const total = Math.max(0, subtotal + shippingFee - discountTotal);

  const code = await nextOrderCode();
  const now = new Date();

  // Keep a first-class customer record for lifetime value and behavior analysis.
  const [existingCustomer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.phone, body.phone))
    .limit(1);
  let customerId: number | null = existingCustomer?.id ?? null;
  if (existingCustomer) {
    await db
      .update(customers)
      .set({
        name: body.customerName,
        email: body.email || null,
        address: body.address,
        city: body.city,
        province: body.province,
        postalCode: body.postalCode || null,
        locale: body.locale,
        updatedAt: now,
      })
      .where(eq(customers.id, existingCustomer.id));
  } else {
    const [created] = await db
      .insert(customers)
      .values({
        name: body.customerName,
        phone: body.phone,
        email: body.email || null,
        address: body.address,
        city: body.city,
        province: body.province,
        postalCode: body.postalCode || null,
        locale: body.locale,
        ordersCount: 0,
        totalSpent: 0,
      })
      .returning({ id: customers.id });
    customerId = created.id;
  }

  const [order] = await db
    .insert(orders)
    .values({
      code,
      status: "pending",
      customerId,
      customerName: body.customerName,
      phone: body.phone,
      email: body.email || null,
      address: body.address,
      city: body.city,
      province: body.province,
      postalCode: body.postalCode || null,
      notes: body.notes || null,
      paymentMethod: "cod",
      paymentStatus: "pending",
      fulfillmentStatus: "unfulfilled",
      channel: "online",
      subtotal,
      shippingFee,
      total,
      discountCode: appliedOffer?.code ?? null,
      discountTotal,
      locale: body.locale,
    })
    .returning({ id: orders.id, code: orders.code });

  if (appliedOffer) {
    await db
      .update(offers)
      .set({ usedCount: sql`${offers.usedCount} + 1`, updatedAt: now })
      .where(eq(offers.id, appliedOffer.id));
  }

  await db.insert(orderEvents).values({
    orderId: order.id,
    type: "order_placed",
    message: `Order placed on the ${body.locale.toUpperCase()} storefront`,
    actor: "customer",
    metadata: {
      total,
      itemCount: verified.reduce((sum, line) => sum + line.quantity, 0),
      discount: discountTotal,
      offer: offerTitle || null,
    },
  });

  await db.insert(orderItems).values(
    verified.map((v) => ({
      orderId: order.id,
      productId: v.productId,
      variantKey: v.variantKey,
      nameSnapshot: v.name,
      variantSnapshot: v.variantLabel,
      imageSnapshot: v.image,
      unitPrice: v.unitPrice,
      quantity: v.quantity,
      lineTotal: v.lineTotal,
    }))
  );

  // Decrement stock (product total + the specific pack size)
  for (const v of verified) {
    if (v.productId == null) continue;
    await db
      .update(products)
      .set({ stock: sql`${products.stock} - ${v.quantity}` })
      .where(eq(products.id, v.productId));
    if (v.variantId != null) {
      await db
        .update(productVariants)
        .set({ stock: sql`${productVariants.stock} - ${v.quantity}` })
        .where(eq(productVariants.id, v.variantId));
    }
  }

  if (customerId != null) {
    await db.insert(customerEvents).values([
      {
        customerId,
        orderId: order.id,
        sessionId: body.sessionId ?? null,
        type: "checkout_completed",
        label: `Completed checkout for ${code}`,
        metadata: { total, itemCount: verified.reduce((sum, line) => sum + line.quantity, 0) },
      },
      {
        customerId,
        orderId: order.id,
        sessionId: body.sessionId ?? null,
        type: "order_placed",
        label: `Placed order ${code} · ${formatPrice(total)}`,
        metadata: { total, code, discount: discountTotal, offer: offerTitle || null },
      },
    ]);

    await db
      .update(customers)
      .set({
        ordersCount: sql`${customers.ordersCount} + 1`,
        totalSpent: sql`${customers.totalSpent} + ${total}`,
        firstOrderAt: now,
        lastOrderAt: now,
        updatedAt: now,
      })
      .where(eq(customers.id, customerId));
  }

  // Pre-build the WhatsApp message so the client can open it instantly.
  const lines = verified
    .map(
      (v) =>
        `• ${v.name.en}${v.variantLabel ? ` (${v.variantLabel.en})` : ""} × ${v.quantity} — ${formatPrice(v.lineTotal)}`
    )
    .join("\n");
  const waText = `Assalam-o-Alaikum IRZA! New order ${code}\n\n${lines}\n\nSubtotal: ${formatPrice(subtotal)}\nDelivery: ${shippingFee === 0 ? "Free" : formatPrice(shippingFee)}${
    discountTotal > 0 ? `\nDiscount${offerTitle ? ` (${offerTitle})` : ""}: −${formatPrice(discountTotal)}` : ""
  }\nTotal: ${formatPrice(total)}\n\nName: ${body.customerName}\nPhone: ${body.phone}\nAddress: ${body.address}, ${body.city}, ${body.province}${
    body.postalCode ? ` ${body.postalCode}` : ""
  }${body.notes ? `\nNotes: ${body.notes}` : ""}\n\nPayment: Cash on delivery`;

  const whatsappNumber = settings?.whatsapp ?? process.env.WHATSAPP_NUMBER ?? WHATSAPP_NUMBER;

  return NextResponse.json({
    ok: true,
    code: order.code,
    subtotal,
    shippingFee,
    discount: discountTotal,
    offerTitle: offerTitle || null,
    total,
    whatsappUrl: whatsappLink(whatsappNumber, waText),
  });
}
