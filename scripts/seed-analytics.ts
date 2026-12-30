/**
 * Demo dataset for the Shopify-style admin: customers, 90 days of orders,
 * order timelines, browsing events, abandoned checkouts and discounts.
 *
 * Run after `npm run db:seed`:
 *   npm run db:seed:analytics
 *
 * The catalog is left untouched. Orders, customers and events are replaced
 * so the analytics views stay internally consistent.
 */
import { db } from "../src/lib/db";
import {
  customerEvents,
  customers,
  discounts,
  orderEvents,
  orderItems,
  orders,
  productVariants,
  products,
  storeSettings,
  type Localized,
} from "../src/lib/db/schema";
import { eq, sql } from "drizzle-orm";

/* ------------------------------------------------------------------ */
/* Deterministic RNG                                                   */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261119);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]!;
const between = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
const chance = (p: number) => rand() < p;

const DAY = 86_400_000;
const NOW = new Date();
const daysAgo = (days: number, hour = 12, minute = 0) => {
  const d = new Date(NOW.getTime() - days * DAY);
  d.setHours(hour, minute, between(0, 59), 0);
  return d;
};

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

const PEOPLE = [
  { name: "Ayesha Qureshi", city: "Lahore", province: "Punjab", tag: "vip" },
  { name: "Bilal Ahmed", city: "Karachi", province: "Sindh", tag: "loyal" },
  { name: "Fatima Noor", city: "Islamabad", province: "Islamabad Capital Territory", tag: "vip" },
  { name: "Hamza Sheikh", city: "Karachi", province: "Sindh", tag: "loyal" },
  { name: "Zainab Raza", city: "Lahore", province: "Punjab", tag: "new" },
  { name: "Usman Tariq", city: "Rawalpindi", province: "Punjab", tag: "at-risk" },
  { name: "Mariam Siddiqui", city: "Karachi", province: "Sindh", tag: "loyal" },
  { name: "Ali Hassan", city: "Faisalabad", province: "Punjab", tag: "new" },
  { name: "Sana Malik", city: "Islamabad", province: "Islamabad Capital Territory", tag: "vip" },
  { name: "Omar Farooq", city: "Peshawar", province: "Khyber Pakhtunkhwa", tag: "at-risk" },
  { name: "Hira Javed", city: "Multan", province: "Punjab", tag: "new" },
  { name: "Danish Iqbal", city: "Karachi", province: "Sindh", tag: "loyal" },
  { name: "Noor Fatima", city: "Lahore", province: "Punjab", tag: "new" },
  { name: "Saad Rehman", city: "Hyderabad", province: "Sindh", tag: "at-risk" },
  { name: "Mehwish Aslam", city: "Karachi", province: "Sindh", tag: "loyal" },
  { name: "Ahmed Raza", city: "Quetta", province: "Balochistan", tag: "new" },
] as const;

const STREETS = [
  "House 14, Street 7, Gulberg III",
  "Flat 2B, Sea Breeze Apartments, Clifton",
  "House 88, Phase IV, DHA",
  "Apartment 5, Bahria Heights, Phase II",
  "Shop 3, Saddar Bazaar",
  "House 21, Model Town Link Road",
  "Villa 9, Askari 11",
  "House 6, F-11 Markaz",
];

const TAG_LABELS: Record<string, string[]> = {
  vip: ["vip", "repeat"],
  loyal: ["repeat"],
  new: ["new"],
  "at-risk": ["repeat", "at-risk"],
};

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  console.log("Seeding demo commerce data…");

  const catalog = await db.select().from(products);
  if (catalog.length === 0) {
    throw new Error("Catalog is empty. Run `npm run db:seed` first.");
  }
  const variants = await db.select().from(productVariants);
  const variantsByProduct = new Map<number, typeof variants>();
  for (const v of variants) {
    const list = variantsByProduct.get(v.productId) ?? [];
    list.push(v);
    variantsByProduct.set(v.productId, list);
  }

  // Clean slate for commerce data (catalog + admin accounts are preserved).
  await db.delete(customerEvents);
  await db.delete(orderEvents);
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(customers);
  await db.delete(discounts);

  // Enrich catalog with the new Shopify-style merchandising fields.
  for (const [i, p] of catalog.entries()) {
    await db
      .update(products)
      .set({
        vendor: "IRZA",
        productType: p.categoryId === 3 ? "Masala blend" : p.categoryId === 2 ? "Ground spice" : "Whole spice",
        tags: ["single-origin", i % 2 === 0 ? "bestseller" : "small-batch"],
        sku: `IRZA-${p.slug.toUpperCase().replaceAll("-", "").slice(0, 8)}`,
        costPerItem: Math.round(p.price * 0.58),
        weightGrams: 250,
        publishedAt: daysAgo(120 - i, 10),
        seoTitle: `${p.name.en} — IRZA Spices`,
        seoDescription: p.tagline?.en ?? `Buy ${p.name.en} online in Pakistan.`,
      })
      .where(eq(products.id, p.id));
    for (const v of variantsByProduct.get(p.id) ?? []) {
      await db
        .update(productVariants)
        .set({ sku: `${p.slug.toUpperCase().replaceAll("-", "").slice(0, 6)}-${v.key.toUpperCase()}` })
        .where(eq(productVariants.id, v.id));
    }
  }

  // Store settings singleton.
  await db
    .insert(storeSettings)
    .values({
      id: 1,
      announcement: "Free delivery over Rs. 3,000 — freshly ground every Friday.",
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: storeSettings.id,
      set: { announcement: "Free delivery over Rs. 3,000 — freshly ground every Friday." },
    });

  /* Discounts ------------------------------------------------------ */
  const discountRows = await db
    .insert(discounts)
    .values([
      {
        code: "WELCOME10",
        description: "10% off a first order",
        type: "percentage",
        value: 10,
        minSubtotal: 1000,
        usageLimit: 500,
        status: "active",
        startsAt: daysAgo(90),
        endsAt: daysAgo(-90),
      },
      {
        code: "FREESHIP",
        description: "Free delivery over Rs. 2,500",
        type: "free_shipping",
        value: 0,
        minSubtotal: 2500,
        usageLimit: null,
        status: "active",
        startsAt: daysAgo(75),
        endsAt: daysAgo(-60),
      },
      {
        code: "EID500",
        description: "Rs. 500 off Eid orders",
        type: "fixed",
        value: 500,
        minSubtotal: 2500,
        usageLimit: 200,
        status: "expired",
        startsAt: daysAgo(120),
        endsAt: daysAgo(45),
      },
      {
        code: "SPICE15",
        description: "15% off masala blends",
        type: "percentage",
        value: 15,
        minSubtotal: 1500,
        usageLimit: 100,
        status: "scheduled",
        startsAt: daysAgo(-5),
        endsAt: daysAgo(-35),
      },
    ])
    .returning();
  const activeDiscounts = discountRows.filter((d) => d.status === "active");

  /* Customers ------------------------------------------------------ */
  const customerIds: number[] = [];
  for (const [i, person] of PEOPLE.entries()) {
    const [row] = await db
      .insert(customers)
      .values({
        name: person.name,
        phone: `03${String(10 + i).padStart(2, "0")}${String(1234500 + i * 137).slice(0, 7)}`,
        email: chance(0.72) ? `${person.name.toLowerCase().replaceAll(" ", ".")}@example.com` : null,
        address: STREETS[i % STREETS.length]!,
        city: person.city,
        province: person.province,
        postalCode: String(44000 + i * 731).slice(0, 5),
        locale: chance(0.25) ? "ur" : "en",
        tags: TAG_LABELS[person.tag] ?? [],
        marketingOptIn: chance(0.55),
        createdAt: daysAgo(95 - i, 9),
      })
      .returning({ id: customers.id });
    customerIds.push(row.id);
  }

  /* Orders --------------------------------------------------------- */
  // A deliberately uneven distribution: a few heavy buyers, many one-timers,
  // and a handful of customers who stopped buying 45+ days ago.
  const orderPlan: Array<{ customerIndex: number; day: number }> = [];
  for (const [i, person] of PEOPLE.entries()) {
    const count =
      person.tag === "vip" ? between(5, 8) : person.tag === "loyal" ? between(3, 6) : person.tag === "at-risk" ? between(2, 4) : between(1, 2);
    for (let n = 0; n < count; n++) {
      const maxDay = person.tag === "at-risk" ? 48 : i % 3 === 0 ? 12 : 88;
      orderPlan.push({ customerIndex: i, day: between(1, maxDay) });
    }
  }
  // A little cluster of very recent orders so "today" views feel alive.
  for (let i = 0; i < 6; i++) {
    orderPlan.push({ customerIndex: between(0, PEOPLE.length - 1), day: 0 });
  }
  orderPlan.sort((a, b) => b.day - a.day);

  let orderNumber = 3001;
  const discountUse = new Map<number, number>();
  const customerAgg = new Map<number, { count: number; spent: number; first: Date; last: Date }>();

  for (const [planIndex, plan] of orderPlan.entries()) {
    const person = PEOPLE[plan.customerIndex]!;
    const customerId = customerIds[plan.customerIndex]!;
    const createdAt = daysAgo(plan.day, between(9, 22), between(0, 59));
    const lineCount = Math.min(catalog.length, chance(0.35) ? 3 : chance(0.6) ? 2 : 1);
    const chosen: typeof catalog = [];
    while (chosen.length < lineCount) {
      const candidate = pick(catalog);
      if (!chosen.some((c) => c.id === candidate.id)) chosen.push(candidate);
    }

    const lines = chosen.map((product) => {
      const productVariantsList = variantsByProduct.get(product.id) ?? [];
      const variant = productVariantsList.length > 0 ? pick(productVariantsList) : null;
      const quantity = chance(0.7) ? 1 : between(2, 3);
      const unitPrice = variant?.price ?? product.price;
      return {
        product,
        variant,
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
      };
    });

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const useDiscount = activeDiscounts.length > 0 && chance(0.22);
    const discount = useDiscount ? pick(activeDiscounts) : null;
    let discountTotal = 0;
    let shippingFee = subtotal >= 3000 ? 0 : 250;
    if (discount) {
      if (discount.type === "percentage") {
        discountTotal = Math.round((subtotal * discount.value) / 100);
      } else if (discount.type === "fixed") {
        discountTotal = Math.min(discount.value, subtotal);
      } else if (discount.type === "free_shipping") {
        shippingFee = 0;
      }
      discountUse.set(discount.id, (discountUse.get(discount.id) ?? 0) + 1);
    }
    const total = Math.max(0, subtotal - discountTotal + shippingFee);

    // Fulfilment state follows age: old orders are delivered, today's are open.
    let status: (typeof orders.$inferInsert)["status"] = "pending";
    let paymentStatus: (typeof orders.$inferInsert)["paymentStatus"] = "pending";
    let fulfillmentStatus: (typeof orders.$inferInsert)["fulfillmentStatus"] = "unfulfilled";
    if (plan.day >= 10) {
      status = chance(0.06) ? "cancelled" : "delivered";
      paymentStatus = status === "cancelled" ? "refunded" : "paid";
      fulfillmentStatus = status === "cancelled" ? "restocked" : "fulfilled";
    } else if (plan.day >= 6) {
      status = "shipped";
      paymentStatus = "paid";
      fulfillmentStatus = "fulfilled";
    } else if (plan.day >= 3) {
      status = "packed";
      paymentStatus = chance(0.5) ? "paid" : "pending";
      fulfillmentStatus = "partial";
    } else if (plan.day >= 1) {
      status = "confirmed";
      paymentStatus = chance(0.35) ? "paid" : "pending";
    } else {
      status = chance(0.7) ? "pending" : "confirmed";
    }

    const [order] = await db
      .insert(orders)
      .values({
        code: `IRZA-${orderNumber++}`,
        status,
        customerId,
        channel: chance(0.15) ? "whatsapp" : chance(0.06) ? "instagram" : "online",
        customerName: person.name,
        phone: `03${String(10 + plan.customerIndex).padStart(2, "0")}${String(1234500 + plan.customerIndex * 137).slice(0, 7)}`,
        email: chance(0.65)
          ? `${person.name.toLowerCase().replaceAll(" ", ".")}@example.com`
          : null,
        address: STREETS[plan.customerIndex % STREETS.length]!,
        city: person.city,
        province: person.province,
        postalCode: String(44000 + plan.customerIndex * 731).slice(0, 5),
        notes: chance(0.12) ? "Please call before delivery." : null,
        paymentMethod: "cod",
        paymentStatus,
        fulfillmentStatus,
        discountCode: discount?.code ?? null,
        discountTotal,
        tags: chance(0.18) ? ["gift"] : [],
        archived: status === "cancelled" && plan.day > 70,
        subtotal,
        shippingFee,
        total,
        locale: chance(0.3) ? "ur" : "en",
        paidAt: paymentStatus === "paid" ? new Date(createdAt.getTime() + 2 * DAY) : null,
        fulfilledAt: fulfillmentStatus === "fulfilled" ? new Date(createdAt.getTime() + 2 * DAY) : null,
        cancelledAt: status === "cancelled" ? new Date(createdAt.getTime() + DAY) : null,
        createdAt,
        updatedAt: createdAt,
      })
      .returning({ id: orders.id, code: orders.code });

    await db.insert(orderItems).values(
      lines.map((line) => ({
        orderId: order.id,
        productId: line.product.id,
        variantKey: line.variant?.key ?? null,
        nameSnapshot: line.product.name as Localized,
        variantSnapshot: line.variant ? (line.variant.label as Localized) : null,
        imageSnapshot: line.product.images[0] ?? null,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
        createdAt,
        updatedAt: createdAt,
      }))
    );

    // Order timeline.
    const events: Array<{ type: string; message: string; actor: string; at: Date }> = [
      { type: "placed", message: `Order placed via ${chance(0.85) ? "online store" : "WhatsApp"}`, actor: "customer", at: createdAt },
    ];
    if (paymentStatus === "paid") {
      events.push({ type: "payment", message: "Payment marked as paid (COD collected)", actor: "system", at: new Date(createdAt.getTime() + DAY) });
    }
    if (status === "packed" || status === "shipped" || status === "delivered") {
      events.push({ type: "fulfillment", message: "Order packed and handed to courier", actor: "admin", at: new Date(createdAt.getTime() + 2 * DAY) });
    }
    if (status === "delivered") {
      events.push({ type: "delivery", message: "Delivered — cash collected", actor: "system", at: new Date(createdAt.getTime() + 3 * DAY) });
    }
    if (status === "cancelled") {
      events.push({ type: "cancelled", message: "Order cancelled and stock restocked", actor: "admin", at: new Date(createdAt.getTime() + DAY) });
    }
    await db.insert(orderEvents).values(
      events.map((event) => ({
        orderId: order.id,
        type: event.type,
        message: event.message,
        actor: event.actor,
        createdAt: event.at,
      }))
    );

    // Browsing trail that ends in this order.
    const sessionId = `sess-${planIndex}-${between(1000, 9999)}`;
    const start = new Date(createdAt.getTime() - between(12, 90) * 60_000);
    const trail = [
      { type: "page_view", label: "Home", minutes: 0, metadata: { path: "/en" } },
      ...lines.map((line, i) => ({
        type: "product_view",
        label: line.product.name.en,
        minutes: 2 + i * 2,
        metadata: { slug: line.product.slug },
      })),
      { type: "add_to_cart", label: "Added to cart", minutes: 8, metadata: { lines: lines.length } },
      { type: "checkout_started", label: "Checkout started", minutes: 11, metadata: { value: subtotal } },
      { type: "order_placed", label: `Order ${order.code}`, minutes: 14, metadata: { orderId: order.id, value: total } },
    ];
    await db.insert(customerEvents).values(
      trail.map((event) => ({
        customerId,
        orderId: event.type === "order_placed" ? order.id : null,
        sessionId,
        type: event.type,
        label: event.label,
        metadata: event.metadata,
        createdAt: new Date(start.getTime() + event.minutes * 60_000),
      }))
    );

    const agg = customerAgg.get(customerId) ?? {
      count: 0,
      spent: 0,
      first: createdAt,
      last: createdAt,
    };
    if (status !== "cancelled") {
      agg.count += 1;
      agg.spent += total;
    }
    if (createdAt < agg.first) agg.first = createdAt;
    if (createdAt > agg.last) agg.last = createdAt;
    customerAgg.set(customerId, agg);
  }

  /* Abandoned + anonymous sessions -------------------------------- */
  const anonymousEvents: Array<typeof customerEvents.$inferInsert> = [];
  for (let s = 0; s < 190; s++) {
    const day = between(0, 89);
    const start = daysAgo(day, between(8, 23), between(0, 59));
    const sessionId = `anon-${s}-${between(1000, 9999)}`;
    const stage = chance(0.42) ? 3 : chance(0.55) ? 2 : 1;
    const product = pick(catalog);
    const value = product.price;
    const anonymous = chance(0.82);
    anonymousEvents.push({
      sessionId,
      type: "page_view",
      label: "Storefront visit",
      metadata: { path: chance(0.5) ? "/en" : "/en/shop", anonymous },
      createdAt: start,
    });
    if (stage >= 1) {
      anonymousEvents.push({
        sessionId,
        type: "product_view",
        label: product.name.en,
        metadata: { slug: product.slug, anonymous },
        createdAt: new Date(start.getTime() + 2 * 60_000),
      });
    }
    if (stage >= 2) {
      anonymousEvents.push({
        sessionId,
        type: "add_to_cart",
        label: "Added to cart",
        metadata: { slug: product.slug, value, anonymous },
        createdAt: new Date(start.getTime() + 5 * 60_000),
      });
    }
    if (stage >= 3) {
      anonymousEvents.push({
        sessionId,
        type: "checkout_started",
        label: "Checkout started",
        metadata: { value, anonymous },
        createdAt: new Date(start.getTime() + 8 * 60_000),
      });
    }
    if (chance(0.18)) {
      anonymousEvents.push({
        sessionId,
        type: "whatsapp_clicked",
        label: "WhatsApp button clicked",
        metadata: { anonymous: true },
        createdAt: new Date(start.getTime() + 9 * 60_000),
      });
    }
  }
  // Chunk large inserts to keep SQLite parameters comfortable.
  for (let i = 0; i < anonymousEvents.length; i += 200) {
    await db.insert(customerEvents).values(anonymousEvents.slice(i, i + 200));
  }

  /* Customer rollups ------------------------------------------------- */
  for (const [customerId, agg] of customerAgg) {
    await db
      .update(customers)
      .set({
        ordersCount: agg.count,
        totalSpent: agg.spent,
        firstOrderAt: agg.first,
        lastOrderAt: agg.last,
      })
      .where(eq(customers.id, customerId));
  }

  /* Discount usage --------------------------------------------------- */
  for (const [id, count] of discountUse) {
    await db.update(discounts).set({ usedCount: count }).where(eq(discounts.id, id));
  }

  const counts = {
    customers: (await db.select({ n: sql<number>`count(*)` }).from(customers))[0]?.n,
    orders: (await db.select({ n: sql<number>`count(*)` }).from(orders))[0]?.n,
    orderItems: (await db.select({ n: sql<number>`count(*)` }).from(orderItems))[0]?.n,
    customerEvents: (await db.select({ n: sql<number>`count(*)` }).from(customerEvents))[0]?.n,
    orderEvents: (await db.select({ n: sql<number>`count(*)` }).from(orderEvents))[0]?.n,
    discounts: (await db.select({ n: sql<number>`count(*)` }).from(discounts))[0]?.n,
  };
  console.log("Done:", counts);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
