import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { and, desc, eq, gte, ne } from "drizzle-orm";
import {
  Activity,
  ArrowUpRight,
  BadgePercent,
  CircleDollarSign,
  MousePointerClick,
  Repeat2,
  ShoppingBag,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { customerEvents, customers, discounts, orders } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import {
  getSalesOverview,
  getTopCustomers,
  getTopProducts,
  normalizeRange,
  rangeDays,
  startOfDaysAgo,
  type RangeKey,
} from "@/lib/admin/metrics";
import {
  BarList,
  Card,
  CardHeader,
  EmptyState,
  formatDate,
  KpiCard,
  MiniBars,
  PageHeader,
  SalesChart,
  customerSegment,
} from "../admin-ui";

export const metadata: Metadata = { title: "Analytics" };

const RANGES: Array<{ key: RangeKey; label: string }> = [
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
];

function AnalyticsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-64 rounded-lg bg-surface-2" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-surface-2" />
        ))}
      </div>
      <div className="mt-5 h-80 rounded-xl bg-surface-2" />
    </div>
  );
}

type EventRow = {
  type: string;
  sessionId: string | null;
  customerId: number | null;
  createdAt: Date;
  label: string | null;
};

function sessionSet(events: EventRow[], type: string): number {
  return new Set(events.filter((event) => event.type === type && event.sessionId).map((event) => event.sessionId)).size;
}

async function AnalyticsContent({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await connection();
  const params = await searchParams;
  const range = normalizeRange(params.range);
  const days = rangeDays(range);
  const start = startOfDaysAgo(days);
  const atRiskCutoff = startOfDaysAgo(45);

  const [overview, topProducts, topCustomers, currentOrders, events, allCustomers, allOrders, discountRows, abandonedRows] =
    await Promise.all([
      getSalesOverview(days),
      getTopProducts(days, 8),
      getTopCustomers(days, 6),
      db
        .select({
          id: orders.id,
          city: orders.city,
          province: orders.province,
          total: orders.total,
          status: orders.status,
          createdAt: orders.createdAt,
          discountTotal: orders.discountTotal,
        })
        .from(orders)
        .where(and(gte(orders.createdAt, start), ne(orders.status, "cancelled"))),
      db
        .select({
          type: customerEvents.type,
          sessionId: customerEvents.sessionId,
          customerId: customerEvents.customerId,
          createdAt: customerEvents.createdAt,
          label: customerEvents.label,
        })
        .from(customerEvents)
        .where(and(gte(customerEvents.createdAt, start), ne(customerEvents.type, "note")))
        .limit(6000),
      db.select().from(customers),
      db
        .select({ customerId: orders.customerId, createdAt: orders.createdAt, status: orders.status, total: orders.total })
        .from(orders),
      db.select().from(discounts).orderBy(desc(discounts.usedCount)),
      db
        .select({
          id: customerEvents.id,
          sessionId: customerEvents.sessionId,
          label: customerEvents.label,
          createdAt: customerEvents.createdAt,
          metadata: customerEvents.metadata,
          customerName: customers.name,
          customerId: customers.id,
        })
        .from(customerEvents)
        .leftJoin(customers, eq(customerEvents.customerId, customers.id))
        .where(eq(customerEvents.type, "checkout_started"))
        .orderBy(desc(customerEvents.createdAt))
        .limit(40),
    ]);

  const sessionCount = new Set(events.filter((event) => event.sessionId).map((event) => event.sessionId)).size;
  const visits = sessionSet(events, "page_view") || sessionCount;
  const productViews = sessionSet(events, "product_view");
  const addToCarts = sessionSet(events, "add_to_cart");
  const checkouts = sessionSet(events, "checkout_started");
  const completed = sessionSet(events, "checkout_completed") || sessionSet(events, "order_placed");
  const orderSessions = Math.max(overview.orderCount, completed);
  const conversion = visits ? Math.min(100, (orderSessions / visits) * 100) : 0;

  const funnelSteps = [
    { label: "Store sessions", value: visits, hint: "Distinct visitors" },
    { label: "Product views", value: productViews, hint: "Viewed a product" },
    { label: "Added to cart", value: addToCarts, hint: "Cart created" },
    { label: "Checkout started", value: checkouts, hint: "Address step" },
    { label: "Order completed", value: orderSessions, hint: `${conversion.toFixed(1)}% conversion` },
  ];

  const cityMap = new Map<string, { revenue: number; orders: number }>();
  for (const order of currentOrders) {
    const city = order.city || "Unknown";
    const current = cityMap.get(city) ?? { revenue: 0, orders: 0 };
    current.revenue += order.total;
    current.orders += 1;
    cityMap.set(city, current);
  }
  const cities = [...cityMap.entries()]
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 7)
    .map(([city, value]) => ({
      label: city,
      value: value.revenue,
      hint: `${value.orders} orders · ${((value.revenue / Math.max(1, overview.grossSales)) * 100).toFixed(0)}% of sales`,
    }));

  const hourSlots = new Map<string, number>([
    ["6a", 0],
    ["9a", 0],
    ["12p", 0],
    ["3p", 0],
    ["6p", 0],
    ["9p", 0],
  ]);
  for (const order of currentOrders) {
    const hour = order.createdAt.getHours();
    const key =
      hour < 9 ? "6a" : hour < 12 ? "9a" : hour < 15 ? "12p" : hour < 18 ? "3p" : hour < 21 ? "6p" : "9p";
    hourSlots.set(key, (hourSlots.get(key) ?? 0) + 1);
  }
  const peakHours = [...hourSlots.entries()].map(([label, value]) => ({ label, value }));

  const weekdayCounts = new Map<string, number>([
    ["Mon", 0],
    ["Tue", 0],
    ["Wed", 0],
    ["Thu", 0],
    ["Fri", 0],
    ["Sat", 0],
    ["Sun", 0],
  ]);
  for (const order of currentOrders) {
    const day = order.createdAt.toLocaleDateString("en-PK", { weekday: "short" });
    weekdayCounts.set(day, (weekdayCounts.get(day) ?? 0) + 1);
  }
  const peakDays = [...weekdayCounts.entries()].map(([label, value]) => ({ label, value }));

  const repeatBuckets = new Map<string, number>([
    ["0 orders", 0],
    ["1 order", 0],
    ["2 orders", 0],
    ["3 orders", 0],
    ["4+ orders", 0],
  ]);
  for (const customer of allCustomers) {
    const bucket =
      customer.ordersCount === 0
        ? "0 orders"
        : customer.ordersCount === 1
          ? "1 order"
          : customer.ordersCount === 2
            ? "2 orders"
            : customer.ordersCount === 3
              ? "3 orders"
              : "4+ orders";
    repeatBuckets.set(bucket, (repeatBuckets.get(bucket) ?? 0) + 1);
  }

  const atRisk = allCustomers
    .filter(
      (customer) =>
        customer.ordersCount >= 1 &&
        customer.lastOrderAt != null &&
        customer.lastOrderAt <= atRiskCutoff &&
        customerSegment({
          ordersCount: customer.ordersCount,
          totalSpent: customer.totalSpent,
          lastOrderAt: customer.lastOrderAt,
        }) === "at-risk"
    )
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 6);

  const ordersBySession = new Set(
    events.filter((event) => event.type === "order_placed" && event.sessionId).map((event) => event.sessionId)
  );
  const abandoned = abandonedRows
    .filter((event) => !event.sessionId || !ordersBySession.has(event.sessionId))
    .slice(0, 6);

  // Cohort retention: first-order month vs. repeat orders in following months.
  const firstOrderByCustomer = new Map<number, Date>();
  for (const customer of allCustomers) {
    if (customer.firstOrderAt) firstOrderByCustomer.set(customer.id, customer.firstOrderAt);
  }
  const cohortMap = new Map<
    string,
    { label: string; size: Set<number>; months: Map<number, Set<number>> }
  >();
  for (const customer of allCustomers) {
    if (!customer.firstOrderAt) continue;
    const date = customer.firstOrderAt;
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const entry = cohortMap.get(key) ?? {
      label: date.toLocaleDateString("en-PK", { month: "short", year: "numeric" }),
      size: new Set<number>(),
      months: new Map<number, Set<number>>(),
    };
    entry.size.add(customer.id);
    cohortMap.set(key, entry);
  }
  for (const order of allOrders) {
    if (!order.customerId || order.status === "cancelled") continue;
    const first = firstOrderByCustomer.get(order.customerId);
    if (!first) continue;
    const cohortKey = `${first.getFullYear()}-${first.getMonth()}`;
    const cohort = cohortMap.get(cohortKey);
    if (!cohort) continue;
    const offset =
      (order.createdAt.getFullYear() - first.getFullYear()) * 12 +
      (order.createdAt.getMonth() - first.getMonth());
    if (offset < 0 || offset > 3) continue;
    const set = cohort.months.get(offset) ?? new Set<number>();
    set.add(order.customerId);
    cohort.months.set(offset, set);
  }
  const cohorts = [...cohortMap.values()]
    .sort((a, b) => b.label.localeCompare(a.label))
    .slice(0, 5)
    .map((cohort) => ({
      label: cohort.label,
      size: cohort.size.size,
      retention: [0, 1, 2, 3].map((offset) => {
        const active = cohort.months.get(offset)?.size ?? 0;
        return cohort.size.size ? Math.round((active / cohort.size.size) * 100) : 0;
      }),
    }));

  const discountRevenue = currentOrders.reduce((sum, order) => sum + order.discountTotal, 0);
  const totalDiscountUses = discountRows.reduce((sum, discount) => sum + discount.usedCount, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Growth"
        title="Analytics"
        description="Sales, conversion, retention and customer behavior — all in one view."
        actions={
          <div className="admin-tabs">
            {RANGES.map((item) => (
              <Link
                key={item.key}
                href={`/admin/analytics?range=${item.key}`}
                className={`admin-tab ${range === item.key ? "admin-tab-active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard label="Gross sales" value={formatPrice(overview.grossSales)} delta={overview.salesDelta} hint="vs previous period" icon={<CircleDollarSign className="h-4 w-4" />} />
        <KpiCard label="Orders" value={overview.orderCount.toLocaleString("en-PK")} delta={overview.orderDelta} hint={`${overview.unfulfilledCount} unfulfilled`} icon={<ShoppingBag className="h-4 w-4" />} accent="gold" />
        <KpiCard label="Average order" value={formatPrice(overview.aov)} delta={overview.aovDelta} hint="per paid order" icon={<Activity className="h-4 w-4" />} />
        <KpiCard label="Returning rate" value={`${overview.returningRate.toFixed(1)}%`} delta={overview.returningDelta} hint={`${overview.returningCustomers} repeat buyers`} icon={<Repeat2 className="h-4 w-4" />} />
        <KpiCard label="Conversion" value={`${conversion.toFixed(1)}%`} hint={`${sessionCount.toLocaleString("en-PK")} sessions`} icon={<MousePointerClick className="h-4 w-4" />} accent="neutral" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card padded={false}>
          <CardHeader
            title="Sales over time"
            description={`${formatPrice(overview.grossSales)} in the last ${days} days`}
            action={
              <span className="admin-chip">
                <ArrowUpRight className="h-3 w-3" /> {formatPrice(overview.aov)} AOV
              </span>
            }
          />
          <div className="px-2 py-4 sm:px-4">
            <SalesChart data={overview.series} height={260} />
          </div>
        </Card>

        <Card padded={false}>
          <CardHeader title="Conversion funnel" description="Distinct sessions at each step" />
          <div className="space-y-4 p-5">
            {funnelSteps.map((step, index) => {
              const width = visits ? Math.max(4, (step.value / visits) * 100) : 4;
              const stepRate =
                index === 0 ? 100 : funnelSteps[index - 1]!.value ? (step.value / funnelSteps[index - 1]!.value) * 100 : 0;
              return (
                <div key={step.label}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[11.5px]">
                    <span className="font-medium text-fg">{step.label}</span>
                    <span className="text-fg-subtle tabular-nums">
                      {step.value.toLocaleString("en-PK")} · {stepRate.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-7 overflow-hidden rounded-md bg-surface-2">
                    <div
                      className="flex h-full items-center rounded-md bg-brand px-2 text-[10px] font-semibold text-brand-fg"
                      style={{ width: `${Math.min(100, width)}%` }}
                    >
                      {step.hint}
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="rounded-lg border border-dashed border-border bg-surface-2/40 p-3 text-[11px] leading-relaxed text-fg-muted">
              <strong className="text-fg">Read this:</strong> {visits.toLocaleString("en-PK")} sessions produced{" "}
              {overview.orderCount} orders. The biggest drop is between{" "}
              {funnelSteps
                .slice(1)
                .map((step, index) => ({
                  step,
                  rate: funnelSteps[index]!.value ? step.value / funnelSteps[index]!.value : 0,
                }))
                .sort((a, b) => a.rate - b.rate)[0]?.step.label ?? "product views"}{" "}
              and the previous step.
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card padded={false}>
          <CardHeader title="Sales by city" description="Where orders come from" />
          <BarList items={cities} valueFormatter={formatPrice} emptyLabel="No orders in this range." />
        </Card>
        <Card padded={false}>
          <CardHeader title="Peak ordering hours" description="Order volume by time of day" />
          <div className="pt-4">
            <MiniBars data={peakHours} formatValue={(value) => `${value} orders`} />
          </div>
          <p className="px-5 pb-4 pt-1 text-[10.5px] text-fg-subtle">Bars start at 6am and end at midnight.</p>
        </Card>
        <Card padded={false}>
          <CardHeader title="Peak days" description="Orders by weekday" />
          <div className="pt-4">
            <MiniBars data={peakDays} formatValue={(value) => `${value} orders`} />
          </div>
          <p className="px-5 pb-4 pt-1 text-[10.5px] text-fg-subtle">Use this to time WhatsApp campaigns and restocks.</p>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card padded={false}>
          <CardHeader
            title="Top products"
            description="Ranked by revenue"
            action={<Link href="/admin/products" className="text-[11px] font-semibold text-brand hover:underline">Manage →</Link>}
          />
          <BarList items={topProducts} valueFormatter={formatPrice} />
        </Card>
        <Card padded={false}>
          <CardHeader
            title="Top customers"
            description="Highest spend in range"
            action={<Link href="/admin/customers" className="text-[11px] font-semibold text-brand hover:underline">All customers →</Link>}
          />
          <BarList items={topCustomers} valueFormatter={formatPrice} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Card padded={false}>
          <CardHeader title="Cohort retention" description="Share of each first-order cohort that ordered again" />
          <div className="overflow-x-auto">
            <table className="admin-table min-w-[520px]">
              <thead>
                <tr>
                  <th>Cohort</th>
                  <th className="text-end">Customers</th>
                  <th className="text-center">Month 0</th>
                  <th className="text-center">Month 1</th>
                  <th className="text-center">Month 2</th>
                  <th className="text-center">Month 3</th>
                </tr>
              </thead>
              <tbody>
                {cohorts.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-fg-subtle">Not enough order history yet.</td></tr>
                ) : (
                  cohorts.map((cohort) => (
                    <tr key={cohort.label}>
                      <td className="font-medium">{cohort.label}</td>
                      <td className="text-end text-fg-muted tabular-nums">{cohort.size}</td>
                      {cohort.retention.map((rate, index) => (
                        <td key={index} className="text-center">
                          <span
                            className="inline-flex min-w-11 justify-center rounded-md px-2 py-1 text-[11px] font-semibold tabular-nums"
                            style={{
                              backgroundColor: `color-mix(in oklab, var(--brand) ${Math.max(4, rate)}%, transparent)`,
                              color: rate > 45 ? "var(--brand-fg)" : "var(--fg)",
                            }}
                          >
                            {rate}%
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-[10.5px] text-fg-subtle">
            Month 0 includes the first order. Repeat orders are counted once per customer per month.
          </p>
        </Card>

        <Card padded={false}>
          <CardHeader title="Repeat purchase mix" description="Customers by lifetime order count" />
          <BarList
            items={[...repeatBuckets.entries()].map(([label, value]) => ({ label, value }))}
            valueFormatter={(value) => `${value} customers`}
          />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card padded={false}>
          <CardHeader title="Discount performance" description={`${formatPrice(discountRevenue)} given in range`} />
          <div className="divide-y divide-border">
            {discountRows.slice(0, 5).map((discount) => (
              <div key={discount.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="admin-code">{discount.code}</p>
                  <p className="mt-0.5 text-[11px] text-fg-subtle">
                    {discount.type === "percentage" ? `${discount.value}% off` : discount.type === "fixed" ? `${formatPrice(discount.value)} off` : "Free delivery"}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-sm font-semibold tabular-nums">{discount.usedCount}</p>
                  <p className="text-[10px] text-fg-subtle">uses</p>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between px-5 py-3 text-[11px]">
              <span className="text-fg-subtle">{totalDiscountUses} total redemptions</span>
              <Link href="/admin/discounts" className="font-semibold text-brand hover:underline">Manage →</Link>
            </div>
          </div>
        </Card>

        <Card padded={false}>
          <CardHeader title="At-risk customers" description="No order in 45+ days" action={<BadgePercent className="h-3.5 w-3.5 text-danger" />} />
          {atRisk.length === 0 ? (
            <EmptyState title="No at-risk customers" description="Everyone has ordered recently." icon={<Users className="h-5 w-5" />} />
          ) : (
            <ul className="divide-y divide-border">
              {atRisk.map((customer) => (
                <li key={customer.id}>
                  <Link href={`/admin/customers/${customer.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-surface-2">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-fg">{customer.name}</p>
                      <p className="text-[10.5px] text-fg-subtle">{customer.city ?? "—"} · last {formatDate(customer.lastOrderAt)}</p>
                    </div>
                    <span className="shrink-0 text-[11.5px] font-semibold text-fg-muted tabular-nums">{formatPrice(customer.totalSpent)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card padded={false}>
          <CardHeader title="Abandoned checkouts" description="Started checkout, no order" action={<ShoppingBag className="h-3.5 w-3.5 text-gold" />} />
          {abandoned.length === 0 ? (
            <EmptyState title="No abandoned checkouts" description="Everyone who started checkout completed it." icon={<ShoppingBag className="h-5 w-5" />} />
          ) : (
            <ul className="divide-y divide-border">
              {abandoned.map((event) => {
                const value = typeof event.metadata?.value === "number" ? event.metadata.value : null;
                return (
                  <li key={event.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      {event.customerId ? (
                        <Link href={`/admin/customers/${event.customerId}`} className="truncate text-[12.5px] font-medium text-fg hover:text-brand">
                          {event.customerName}
                        </Link>
                      ) : (
                        <p className="text-[12.5px] font-medium text-fg">Guest session</p>
                      )}
                      <p className="truncate text-[10.5px] text-fg-subtle">{event.label}</p>
                    </div>
                    <div className="text-end">
                      {value != null && <p className="text-[11.5px] font-semibold tabular-nums">{formatPrice(value)}</p>}
                      <p className="text-[10px] text-fg-subtle">{formatDate(event.createdAt)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <p className="mt-4 text-[10.5px] text-fg-subtle">
        Funnel and behavior metrics use storefront events when available; order and revenue metrics use live order records.
        {process.env.NODE_ENV !== "production" && " Current data includes the sample analytics dataset."}
      </p>
    </div>
  );
}

export default function AnalyticsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  return (
    <Suspense fallback={<AnalyticsSkeleton />}>
      <AnalyticsContent searchParams={searchParams} />
    </Suspense>
  );
}
