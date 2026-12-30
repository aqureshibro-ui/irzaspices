import { and, desc, eq, gte, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { customerEvents, customers, orderItems, orders, products } from "@/lib/db/schema";

export const RANGE_OPTIONS = [
  { key: "7", label: "7 days", days: 7 },
  { key: "30", label: "30 days", days: 30 },
  { key: "90", label: "90 days", days: 90 },
] as const;

export type RangeKey = (typeof RANGE_OPTIONS)[number]["key"];

export function normalizeRange(value: string | string[] | undefined): RangeKey {
  const key = Array.isArray(value) ? value[0] : value;
  return key === "7" || key === "90" ? key : "30";
}

export function rangeDays(key: RangeKey): number {
  return key === "7" ? 7 : key === "90" ? 90 : 30;
}

export function startOfDaysAgo(days: number): Date {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

export function pctDelta(current: number, previous: number): number | null {
  if (!previous) return current > 0 ? 100 : null;
  return ((current - previous) / previous) * 100;
}

export type DailyPoint = { key: string; label: string; value: number };

export function dailySalesSeries(
  rows: Array<{ createdAt: Date; total: number }>,
  days: number
): DailyPoint[] {
  const buckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - i);
    buckets.set(date.toISOString().slice(0, 10), 0);
  }
  for (const row of rows) {
    const key = row.createdAt.toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + row.total);
  }
  return [...buckets.entries()].map(([key, value]) => ({
    key,
    label: new Date(`${key}T12:00:00Z`).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
    value,
  }));
}

export type SalesOverview = {
  days: number;
  grossSales: number;
  previousSales: number;
  salesDelta: number | null;
  orderCount: number;
  previousOrderCount: number;
  orderDelta: number | null;
  aov: number;
  previousAov: number;
  aovDelta: number | null;
  returningRate: number;
  previousReturningRate: number;
  returningDelta: number | null;
  newCustomers: number;
  returningCustomers: number;
  uniqueCustomers: number;
  series: DailyPoint[];
  pendingOrders: number;
  lowStockCount: number;
  unfulfilledCount: number;
  discountOrders: number;
};

export async function getSalesOverview(days: number): Promise<SalesOverview> {
  const currentStart = startOfDaysAgo(days);
  const previousStart = startOfDaysAgo(days * 2);

  const [rows, newCustomerRows, pendingRows, lowStockRows] = await Promise.all([
    db
      .select({
        id: orders.id,
        customerId: orders.customerId,
        total: orders.total,
        status: orders.status,
        createdAt: orders.createdAt,
        paymentStatus: orders.paymentStatus,
        fulfillmentStatus: orders.fulfillmentStatus,
        discountTotal: orders.discountTotal,
        archived: orders.archived,
      })
      .from(orders)
      .where(gte(orders.createdAt, previousStart))
      .orderBy(desc(orders.createdAt)),
    db
      .select({ n: sql<number>`count(*)` })
      .from(customers)
      .where(gte(customers.firstOrderAt, currentStart)),
    db
      .select({ n: sql<number>`count(*)` })
      .from(orders)
      .where(and(eq(orders.status, "pending"), eq(orders.archived, false))),
    db
      .select({ n: sql<number>`count(*)` })
      .from(products)
      .where(and(sql`${products.stock} <= 15`, eq(products.status, "active"))),
  ]);

  const current = rows.filter((row) => row.createdAt >= currentStart && row.status !== "cancelled");
  const previous = rows.filter(
    (row) => row.createdAt < currentStart && row.createdAt >= previousStart && row.status !== "cancelled"
  );

  const grossSales = current.reduce((sum, row) => sum + row.total, 0);
  const previousSales = previous.reduce((sum, row) => sum + row.total, 0);
  const orderCount = current.length;
  const previousOrderCount = previous.length;
  const aov = orderCount ? grossSales / orderCount : 0;
  const previousAov = previousOrderCount ? previousSales / previousOrderCount : 0;

  const currentByCustomer = new Map<number, number>();
  for (const row of current) {
    if (row.customerId) currentByCustomer.set(row.customerId, (currentByCustomer.get(row.customerId) ?? 0) + 1);
  }
  const previousByCustomer = new Map<number, number>();
  for (const row of previous) {
    if (row.customerId) previousByCustomer.set(row.customerId, (previousByCustomer.get(row.customerId) ?? 0) + 1);
  }
  const uniqueCustomers = currentByCustomer.size;
  const returningCustomers = [...currentByCustomer.values()].filter((n) => n > 1).length;
  const previousUnique = previousByCustomer.size;
  const previousReturning = [...previousByCustomer.values()].filter((n) => n > 1).length;
  const returningRate = uniqueCustomers ? (returningCustomers / uniqueCustomers) * 100 : 0;
  const previousReturningRate = previousUnique ? (previousReturning / previousUnique) * 100 : 0;

  return {
    days,
    grossSales,
    previousSales,
    salesDelta: pctDelta(grossSales, previousSales),
    orderCount,
    previousOrderCount,
    orderDelta: pctDelta(orderCount, previousOrderCount),
    aov,
    previousAov,
    aovDelta: pctDelta(aov, previousAov),
    returningRate,
    previousReturningRate,
    returningDelta: pctDelta(returningRate, previousReturningRate),
    newCustomers: Number(newCustomerRows[0]?.n ?? 0),
    returningCustomers,
    uniqueCustomers,
    series: dailySalesSeries(current, days),
    pendingOrders: Number(pendingRows[0]?.n ?? 0),
    lowStockCount: Number(lowStockRows[0]?.n ?? 0),
    unfulfilledCount: current.filter((row) => row.fulfillmentStatus === "unfulfilled").length,
    discountOrders: current.filter((row) => row.discountTotal > 0).length,
  };
}

export async function getTopProducts(days: number, limit = 6) {
  const start = startOfDaysAgo(days);
  const rows = await db
    .select({
      name: orderItems.nameSnapshot,
      quantity: sql<number>`sum(${orderItems.quantity})`,
      revenue: sql<number>`sum(${orderItems.lineTotal})`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(and(gte(orders.createdAt, start), ne(orders.status, "cancelled")))
    .groupBy(orderItems.nameSnapshot)
    .orderBy(sql`sum(${orderItems.lineTotal}) desc`)
    .limit(limit);
  return rows.map((row) => {
    const name = row.name as { en?: string } | null;
    return {
      label: name?.en ?? "Unknown product",
      value: Number(row.revenue),
      hint: `${Number(row.quantity)} units sold`,
    };
  });
}

export async function getTopCustomers(days: number, limit = 6) {
  const start = startOfDaysAgo(days);
  const rows = await db
    .select({
      id: customers.id,
      name: customers.name,
      city: customers.city,
      revenue: sql<number>`sum(${orders.total})`,
      orders: sql<number>`count(${orders.id})`,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(and(gte(orders.createdAt, start), ne(orders.status, "cancelled")))
    .groupBy(customers.id)
    .orderBy(sql`sum(${orders.total}) desc`)
    .limit(limit);
  return rows.map((row) => ({
    label: row.name,
    value: Number(row.revenue),
    hint: `${Number(row.orders)} orders · ${row.city ?? "Pakistan"}`,
    href: `/admin/customers/${row.id}`,
  }));
}

export async function getRecentOrders(limit = 7) {
  return db
    .select({
      id: orders.id,
      code: orders.code,
      customerName: orders.customerName,
      total: orders.total,
      status: orders.status,
      paymentStatus: orders.paymentStatus,
      fulfillmentStatus: orders.fulfillmentStatus,
      createdAt: orders.createdAt,
      city: orders.city,
      itemCount: sql<number>`(select coalesce(sum(quantity), 0) from order_items where order_id = ${orders.id})`,
    })
    .from(orders)
    .where(eq(orders.archived, false))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}

export async function getActivity(limit = 8) {
  return db
    .select({
      id: customerEvents.id,
      type: customerEvents.type,
      label: customerEvents.label,
      createdAt: customerEvents.createdAt,
      customerId: customers.id,
      customerName: customers.name,
      city: customers.city,
      orderId: customerEvents.orderId,
    })
    .from(customerEvents)
    .leftJoin(customers, eq(customerEvents.customerId, customers.id))
    .orderBy(desc(customerEvents.createdAt))
    .limit(limit);
}

export async function getLowStock(limit = 6) {
  return db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      stock: products.stock,
      status: products.status,
      sku: products.sku,
    })
    .from(products)
    .where(and(sql`${products.stock} <= 15`, eq(products.status, "active")))
    .orderBy(products.stock)
    .limit(limit);
}
