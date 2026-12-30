import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { offers, products } from "@/lib/db/schema";
import {
  bestAutomaticOffer,
  computeOffer,
  isOfferLive,
  type OfferContext,
} from "@/lib/offers";

const bodySchema = z.object({
  code: z.string().max(40).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(160),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1)
    .max(50),
});

/** Preview an offer (code or automatic) without creating an order. */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Add items before applying an offer." }, { status: 400 });
  }

  const slugs = [...new Set(parsed.data.items.map((item) => item.slug))];
  const rows = await db
    .select({ id: products.id, slug: products.slug, price: products.price, status: products.status })
    .from(products)
    .where(inArray(products.slug, slugs));
  if (rows.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const priceBySlug = new Map(rows.filter((row) => row.status === "active").map((row) => [row.slug, row]));
  const lines = parsed.data.items
    .map((item) => {
      const product = priceBySlug.get(item.slug);
      if (!product) return null;
      return { productId: product.id, price: product.price, quantity: item.quantity };
    })
    .filter((line): line is { productId: number; price: number; quantity: number } => line !== null);

  if (lines.length === 0) {
    return NextResponse.json({ error: "These products are no longer available." }, { status: 400 });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const context: OfferContext = { subtotal, shippingFee: 0, lines };

  let offer = null;
  if (parsed.data.code) {
    const wanted = parsed.data.code.trim().toUpperCase();
    const [candidate] = await db.select().from(offers).where(eq(offers.code, wanted)).limit(1);
    if (!candidate) return NextResponse.json({ error: "That code is not valid." }, { status: 404 });
    if (!isOfferLive(candidate)) {
      return NextResponse.json({ error: "That offer has ended." }, { status: 410 });
    }
    if (subtotal < candidate.minSubtotal) {
      return NextResponse.json(
        { error: `Minimum order for this offer is Rs ${candidate.minSubtotal.toLocaleString("en-PK")}.` },
        { status: 400 }
      );
    }
    offer = candidate;
  } else {
    const automatic = await db.select().from(offers).where(eq(offers.status, "active"));
    offer = bestAutomaticOffer(automatic, context);
  }

  if (!offer) {
    return NextResponse.json({ ok: true, discount: 0, freeShipping: false, title: null, code: null });
  }

  const result = computeOffer(offer, context);
  if (parsed.data.code && result.discount === 0 && !result.freeShipping) {
    return NextResponse.json(
      { error: "Your cart does not qualify for this offer yet." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    code: offer.code,
    title: offer.title,
    label: result.label,
    discount: result.discount,
    freeShipping: result.freeShipping,
    subtotal,
  });
}
