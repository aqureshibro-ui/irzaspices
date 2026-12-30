import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  PackagePlus,
  ReceiptText,
  Users,
  Wand2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  RANGE_OPTIONS,
  getActivity,
  getLowStock,
  getRecentOrders,
  getSalesOverview,
  getTopCustomers,
  getTopProducts,
  normalizeRange,
  rangeDays,
  type RangeKey,
} from "@/lib/admin/metrics";
import {
  BarList,
  Card,
  CardHeader,
  EmptyState,
  KpiCard,
  OrderStatusBadge,
  PageHeader,
  PaymentBadge,
  SalesChart,
  Timeline,
  formatDate,
  formatDateTime,
  percent,
} from "./admin-ui";

export const metadata: Metadata = { title: "Home" };

function HomeSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-9 w-48 rounded-lg bg-surface-2" />
      <div className="mt-3 h-4 w-80 rounded bg-surface-2" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <div className="h-80 rounded-2xl bg-surface-2" />
        <div className="h-80 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

function RangeTabs({ active }: { active: RangeKey }) {
  return (
    <div className="admin-tabs border-0 bg-transparent p-0" role="tablist" aria-label="Date range">
      {RANGE_OPTIONS.map((option) => (
        <Link
          key={option.key}
          href={`/admin?range=${option.key}`}
          role="tab"
          aria-selected={option.key === active}
          className={`admin-tab ${option.key === active ? "admin-tab-active" : ""}`}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}

async function HomeContent({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const params = await searchParams;
  const range = normalizeRange(params.range);
  await connection();
  const days = rangeDays(range);
  const [overview, topProducts, recentOrders, activity, lowStock, topCustomers] = await Promise.all([
    getSalesOverview(days),
    getTopProducts(days, 5),
    getRecentOrders(6),
    getActivity(6),
    getLowStock(5),
    getTopCustomers(days, 4),
  ]);

  const oneTime = Math.max(0, overview.uniqueCustomers - overview.returningCustomers);
  const repeatRate = overview.returningRate;

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Home"
        description={
          <>
            {formatDate(new Date())} · A live read on sales, fulfillment and customer behaviour.
          </>
        }
        actions={
          <>
            <Link href="/en" target="_blank" rel="noreferrer" className="admin-btn admin-btn-ghost">
              View storefront <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/admin/products/new" className="admin-btn admin-btn-primary">
              <PackagePlus className="h-4 w-4" /> Add product
            </Link>
          </>
        }
      />

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Gross sales"
          value={formatPrice(overview.grossSales)}
          delta={overview.salesDelta}
          hint={`vs. previous ${days} days`}
          icon={<CircleDollarSign className="h-4 w-4" strokeWidth={1.8} />}
          accent="brand"
        />
        <KpiCard
          label="Orders"
          value={overview.orderCount.toLocaleString("en-PK")}
          delta={overview.orderDelta}
          hint={`${overview.pendingOrders} awaiting confirmation`}
          icon={<ReceiptText className="h-4 w-4" strokeWidth={1.8} />}
          accent="gold"
        />
        <KpiCard
          label="Average order value"
          value={formatPrice(Math.round(overview.aov))}
          delta={overview.aovDelta}
          hint={`Previous ${formatPrice(Math.round(overview.previousAov))}`}
          icon={<Boxes className="h-4 w-4" strokeWidth={1.8} />}
          accent="neutral"
        />
        <KpiCard
          label="Returning customer rate"
          value={percent(overview.returningRate)}
          delta={overview.returningDelta}
          hint={`${overview.returningCustomers} of ${overview.uniqueCustomers} customers`}
          icon={<Users className="h-4 w-4" strokeWidth={1.8} />}
          accent="brand"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Card padded={false} className="overflow-hidden">
          <CardHeader
            title="Sales over time"
            description={`Gross sales · ${RANGE_OPTIONS.find((o) => o.key === range)?.label}`}
            action={<RangeTabs active={range} />}
          />
          <div className="px-3 pt-4 pb-1 sm:px-5">
            <div className="mb-1 flex flex-wrap items-end justify-between gap-2 px-2">
              <div>
                <p className="text-[28px] leading-none font-semibold tracking-[-0.04em] text-fg tabular-nums">
                  {formatPrice(overview.grossSales)}
                </p>
                <p className="mt-1.5 text-[11px] text-fg-subtle">
                  {overview.orderCount} orders · {formatPrice(Math.round(overview.aov))} AOV
                </p>
              </div>
              {overview.salesDelta != null && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    overview.salesDelta >= 0 ? "bg-brand-soft text-brand" : "bg-danger/10 text-danger"
                  }`}
                >
                  {overview.salesDelta >= 0 ? "↑" : "↓"} {Math.abs(overview.salesDelta).toFixed(1)}%
                </span>
              )}
            </div>
            <SalesChart data={overview.series} height={250} />
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader
            title="Customer pulse"
            description={`Behaviour across the last ${days} days`}
            action={
              <Link href={`/admin/customers?range=${range}`} className="text-[11px] font-semibold text-brand hover:underline">
                All customers
              </Link>
            }
          />
          <div className="flex items-center gap-5 border-b border-border px-5 py-5">
            <div
              className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(var(--brand) ${Math.min(100, repeatRate)}%, var(--surface-2) 0)`,
              }}
            >
              <div className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full bg-bg-elevated">
                <span className="text-xl font-semibold tracking-[-0.03em] text-fg tabular-nums">
                  {percent(repeatRate, 0)}
                </span>
                <span className="text-[9px] tracking-wide text-fg-subtle uppercase">repeat</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-fg">Repeat purchase rate</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-fg-subtle">
                {overview.returningCustomers} returning customers out of {overview.uniqueCustomers}. A healthy spice
                cupboard brings people back.
              </p>
            </div>
          </div>
          <dl className="divide-y divide-border">
            {[
              { label: "New customers", value: overview.newCustomers.toLocaleString("en-PK"), hint: "First order in range" },
              { label: "Returning customers", value: overview.returningCustomers.toLocaleString("en-PK"), hint: "2+ orders in range" },
              { label: "One-time buyers", value: oneTime.toLocaleString("en-PK"), hint: "Nurture with a second order" },
              {
                label: "Discount-assisted orders",
                value: overview.discountOrders.toLocaleString("en-PK"),
                hint: `${overview.orderCount ? percent((overview.discountOrders / overview.orderCount) * 100, 0) : "0%"} of orders`,
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <dt className="text-[12.5px] font-medium text-fg">{row.label}</dt>
                  <dd className="text-[10.5px] text-fg-subtle">{row.hint}</dd>
                </div>
                <span className="text-sm font-semibold text-fg tabular-nums">{row.value}</span>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Card padded={false} className="overflow-hidden">
          <CardHeader
            title="Recent orders"
            description="Newest first, including unpaid and unfulfilled"
            action={
              <Link href="/admin/orders" className="text-[11px] font-semibold text-brand hover:underline">
                View all
              </Link>
            }
          />
          {recentOrders.length === 0 ? (
            <EmptyState title="No orders yet" description="Orders placed on the storefront will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Fulfillment</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.code}`} className="admin-code hover:text-brand">
                          {order.code}
                        </Link>
                        <p className="mt-0.5 text-[10.5px] text-fg-subtle">
                          {Number(order.itemCount)} {Number(order.itemCount) === 1 ? "item" : "items"}
                        </p>
                      </td>
                      <td>
                        <p className="font-medium text-fg">{order.customerName}</p>
                        <p className="text-[10.5px] text-fg-subtle">{order.city}</p>
                      </td>
                      <td className="whitespace-nowrap text-fg-muted">{formatDateTime(order.createdAt)}</td>
                      <td>
                        <div className="flex flex-col items-start gap-1">
                          <PaymentBadge status={order.paymentStatus} />
                          <span className="text-[10px] text-fg-subtle">COD</span>
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-col items-start gap-1">
                          <OrderStatusBadge status={order.status} />
                        </div>
                      </td>
                      <td className="text-end font-semibold whitespace-nowrap tabular-nums">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-5">
          <Card padded={false} className="overflow-hidden">
            <CardHeader title="Top products" description={`By revenue · ${days} days`} />
            <BarList items={topProducts} valueFormatter={(value) => formatPrice(value)} emptyLabel="No sales in this range." />
          </Card>

          <Card padded={false} className="overflow-hidden">
            <CardHeader title="Low stock" description="At or below 15 units" action={<Link href="/admin/products?tab=low" className="text-[11px] font-semibold text-brand hover:underline">Manage</Link>} />
            {lowStock.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-fg-subtle">Everything is comfortably stocked.</p>
            ) : (
              <ul className="divide-y divide-border">
                {lowStock.map((product) => (
                  <li key={product.id}>
                    <Link href={`/admin/products/${product.slug}`} className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-surface-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-fg">
                          {(product.name as { en?: string }).en}
                        </p>
                        <p className="text-[10px] text-fg-subtle">{product.sku ?? "No SKU"}</p>
                      </div>
                      <span className={`text-sm font-semibold tabular-nums ${product.stock <= 5 ? "text-danger" : "text-gold-strong"}`}>
                        {product.stock} left
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-[1.15fr_1fr_0.9fr]">
        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Customer activity" description="Latest storefront signals" />
          <Timeline
            items={activity.map((event) => ({
              title: event.label ?? event.type.replaceAll("_", " "),
              detail: [event.customerName ?? "Anonymous visitor", event.city].filter(Boolean).join(" · "),
              at: event.createdAt,
              tone:
                event.type === "order_placed" || event.type === "checkout_completed"
                  ? "success"
                  : event.type === "checkout_started"
                    ? "warning"
                    : "neutral",
            }))}
          />
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Top customers" description={`By spend · ${days} days`} action={<Link href="/admin/customers" className="text-[11px] font-semibold text-brand hover:underline">View all</Link>} />
          <BarList items={topCustomers} valueFormatter={(value) => formatPrice(value)} emptyLabel="No customer spend yet." />
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Store health" description="Setup and operations" />
          <ul className="divide-y divide-border">
            {[
              {
                title: "Store details",
                detail: "Shipping, WhatsApp and announcement",
                href: "/admin/settings",
                ok: true,
              },
              {
                title: "Active catalogue",
                detail: `${overview.lowStockCount} low-stock SKUs need attention`,
                href: "/admin/products?tab=low",
                ok: overview.lowStockCount === 0,
              },
              {
                title: "Pending orders",
                detail: `${overview.pendingOrders} to confirm`,
                href: "/admin/orders?tab=open",
                ok: overview.pendingOrders === 0,
              },
              {
                title: "Customer memory",
                detail: `${overview.uniqueCustomers} customers identified in range`,
                href: "/admin/customers",
                ok: overview.uniqueCustomers > 0,
              },
            ].map((item) => (
              <li key={item.title}>
                <Link href={item.href} className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      item.ok ? "bg-brand-soft text-brand" : "bg-gold-soft text-gold-strong"
                    }`}
                    aria-hidden
                  >
                    {item.ok ? "✓" : "!"}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-medium text-fg">{item.title}</span>
                    <span className="mt-0.5 block text-[11px] text-fg-subtle">{item.detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-5 py-3">
            <Link href="/admin/analytics" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand hover:underline">
              <Wand2 className="h-3.5 w-3.5" /> Open analytics
            </Link>
          </div>
        </Card>
      </div>

      <p className="mt-6 flex items-center gap-2 text-[10.5px] text-fg-subtle">
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        Demo dataset loaded · analytics reflect 90 days of simulated storefront behaviour.
      </p>
    </div>
  );
}

export default function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
