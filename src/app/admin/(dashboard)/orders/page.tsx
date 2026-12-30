import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { desc, getTableColumns, sql } from "drizzle-orm";
import { Download, Filter, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import { bulkOrderAction } from "../../actions";
import {
  AdminSearch,
  AdminTabs,
  Avatar,
  Card,
  EmptyState,
  FulfillmentBadge,
  OrderStatusBadge,
  PageHeader,
  Pagination,
  PaymentBadge,
  buildAdminHref,
  formatDateTime,
} from "../admin-ui";
import { SelectAllOrders } from "./select-all-orders";

export const metadata: Metadata = { title: "Orders" };

type Search = {
  tab?: string;
  q?: string;
  payment?: string;
  fulfillment?: string;
  sort?: string;
  page?: string;
};

const PAGE_SIZE = 20;

const TABS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "unfulfilled", label: "Unfulfilled" },
  { key: "unpaid", label: "Unpaid" },
  { key: "archived", label: "Archived" },
] as const;

function OrdersSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-9 w-44 rounded-lg bg-surface-2" />
      <div className="mt-3 h-4 w-72 rounded bg-surface-2" />
      <div className="mt-6 h-10 w-full rounded-lg bg-surface-2" />
      <div className="mt-4 h-96 rounded-2xl bg-surface-2" />
    </div>
  );
}

async function OrdersContent({ searchParams }: { searchParams: Promise<Search> }) {
  await connection();
  const params = await searchParams;
  const tab = TABS.find((item) => item.key === params.tab)?.key ?? "all";
  const query = (params.q ?? "").trim().toLowerCase();
  const paymentFilter = params.payment ?? "all";
  const fulfillmentFilter = params.fulfillment ?? "all";
  const sort = params.sort ?? "date-desc";
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const rows = await db
    .select({
      ...getTableColumns(orders),
      itemCount: sql<number>`(select coalesce(sum(quantity), 0) from order_items where order_id = ${orders.id})`,
    })
    .from(orders)
    .orderBy(desc(orders.createdAt));

  const counts = {
    all: rows.filter((row) => !row.archived).length,
    open: rows.filter(
      (row) => !row.archived && row.status !== "cancelled" && row.fulfillmentStatus !== "fulfilled"
    ).length,
    unfulfilled: rows.filter(
      (row) => !row.archived && row.status !== "cancelled" && row.fulfillmentStatus === "unfulfilled"
    ).length,
    unpaid: rows.filter(
      (row) =>
        !row.archived &&
        (row.paymentStatus === "pending" || row.paymentStatus === "partially_refunded")
    ).length,
    archived: rows.filter((row) => row.archived).length,
  };

  const filtered = rows
    .filter((row) => {
      if (tab === "archived") return row.archived;
      if (row.archived) return false;
      if (tab === "open") return row.status !== "cancelled" && row.fulfillmentStatus !== "fulfilled";
      if (tab === "unfulfilled") return row.status !== "cancelled" && row.fulfillmentStatus === "unfulfilled";
      if (tab === "unpaid") {
        return row.paymentStatus === "pending" || row.paymentStatus === "partially_refunded";
      }
      return true;
    })
    .filter((row) => {
      if (!query) return true;
      return [row.code, row.customerName, row.phone, row.city, row.email ?? "", row.trackingNumber ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(query);
    })
    .filter((row) => paymentFilter === "all" || row.paymentStatus === paymentFilter)
    .filter((row) => fulfillmentFilter === "all" || row.fulfillmentStatus === fulfillmentFilter);

  filtered.sort((a, b) => {
    if (sort === "date-asc") return a.createdAt.getTime() - b.createdAt.getTime();
    if (sort === "total-desc") return b.total - a.total;
    if (sort === "total-asc") return a.total - b.total;
    if (sort === "customer") return a.customerName.localeCompare(b.customerName);
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const csvParams = new URLSearchParams();
  if (query) csvParams.set("q", query);
  if (paymentFilter !== "all") csvParams.set("payment", paymentFilter);
  if (fulfillmentFilter !== "all") csvParams.set("fulfillment", fulfillmentFilter);
  if (tab !== "all") csvParams.set("tab", tab);

  return (
    <div>
      <PageHeader
        eyebrow="Operations"
        title="Orders"
        description={
          <>
            {counts.open} open · {counts.unfulfilled} unfulfilled · {counts.unpaid} unpaid
          </>
        }
        actions={
          <>
            <Link href={`/admin/orders/export?${csvParams.toString()}`} className="admin-btn admin-btn-ghost">
              <Download className="h-4 w-4" /> Export
            </Link>
            <Link href="/en/checkout" className="admin-btn admin-btn-primary">
              <Plus className="h-4 w-4" /> New order
            </Link>
          </>
        }
      />

      <div className="mt-6">
        <AdminTabs
          items={TABS.map((item) => ({ key: item.key, label: item.label, count: counts[item.key] }))}
          active={tab}
          basePath="/admin/orders"
          params={{ q: params.q, payment: params.payment, fulfillment: params.fulfillment, sort: params.sort }}
        />
      </div>

      <Card padded={false} className="mt-4 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="w-full lg:max-w-sm">
            <AdminSearch
              action="/admin/orders"
              query={params.q}
              placeholder="Search order, customer, phone…"
              params={{
                tab: tab === "all" ? undefined : tab,
                payment: paymentFilter === "all" ? undefined : paymentFilter,
                fulfillment: fulfillmentFilter === "all" ? undefined : fulfillmentFilter,
                sort: sort === "date-desc" ? undefined : sort,
              }}
            />
          </div>
          <form action="/admin/orders" method="GET" className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="tab" value={tab} />
            {params.q && <input type="hidden" name="q" value={params.q} />}
            <Filter className="h-3.5 w-3.5 text-fg-subtle" />
            <select name="payment" defaultValue={paymentFilter} className="admin-select h-9 w-auto min-w-32 text-xs" aria-label="Payment status">
              <option value="all">Any payment</option>
              <option value="pending">Payment pending</option>
              <option value="paid">Paid</option>
              <option value="partially_refunded">Partially refunded</option>
              <option value="refunded">Refunded</option>
            </select>
            <select name="fulfillment" defaultValue={fulfillmentFilter} className="admin-select h-9 w-auto min-w-36 text-xs" aria-label="Fulfillment status">
              <option value="all">Any fulfillment</option>
              <option value="unfulfilled">Unfulfilled</option>
              <option value="partial">Partially fulfilled</option>
              <option value="fulfilled">Fulfilled</option>
              <option value="restocked">Restocked</option>
            </select>
            <select name="sort" defaultValue={sort} className="admin-select h-9 w-auto min-w-32 text-xs" aria-label="Sort orders">
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="total-desc">Highest total</option>
              <option value="total-asc">Lowest total</option>
              <option value="customer">Customer A–Z</option>
            </select>
            <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
              Apply
            </button>
            {(paymentFilter !== "all" || fulfillmentFilter !== "all" || sort !== "date-desc") && (
              <Link
                href={buildAdminHref("/admin/orders", { tab: tab === "all" ? undefined : tab, q: params.q })}
                className="text-[11px] text-fg-subtle hover:text-fg"
              >
                Reset
              </Link>
            )}
          </form>
        </div>

        <form id="bulk-orders" action={bulkOrderAction}></form>
        {visible.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-2/40 px-4 py-2.5">
            <span className="text-[11px] text-fg-subtle">With selected:</span>
            {[
              { value: "paid", label: "Mark as paid" },
              { value: "fulfill", label: "Mark fulfilled" },
              { value: "archive", label: "Archive" },
              { value: "unarchive", label: "Unarchive" },
            ].map((action) => (
              <button
                key={action.value}
                type="submit"
                form="bulk-orders"
                name="action"
                value={action.value}
                className="rounded-md border border-border bg-bg-elevated px-2.5 py-1 text-[11px] font-medium text-fg-muted transition-colors hover:border-brand/40 hover:text-fg"
              >
                {action.label}
              </button>
            ))}
            <span className="ms-auto text-[10.5px] text-fg-subtle">
              {filtered.length} of {rows.length} orders
            </span>
          </div>
        )}

        {visible.length === 0 ? (
          <EmptyState
            title="No orders match this view"
            description="Try clearing filters or searching for a different customer, phone number or order code."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="w-9">
                    <SelectAllOrders formId="bulk-orders" />
                  </th>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Channel</th>
                  <th className="text-end">Total</th>
                  <th>Payment</th>
                  <th>Fulfillment</th>
                  <th>Items</th>
                  <th>Delivery</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((order) => (
                  <tr key={order.id} className={order.archived ? "opacity-65" : undefined}>
                    <td>
                      <input
                        type="checkbox"
                        name="ids"
                        value={order.id}
                        form="bulk-orders"
                        aria-label={`Select ${order.code}`}
                        className="admin-checkbox"
                      />
                    </td>
                    <td>
                      <Link href={`/admin/orders/${order.code}`} className="admin-code hover:text-brand">
                        {order.code}
                      </Link>
                      <p className="mt-0.5">
                        <OrderStatusBadge status={order.status} />
                      </p>
                    </td>
                    <td className="whitespace-nowrap text-fg-muted">{formatDateTime(order.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={order.customerName} size="sm" />
                        <div className="min-w-0">
                          <p className="max-w-[11rem] truncate font-medium text-fg">{order.customerName}</p>
                          <p className="text-[10.5px] text-fg-subtle">{order.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-[11.5px] text-fg-muted capitalize">{order.channel}</td>
                    <td className="text-end font-semibold whitespace-nowrap tabular-nums">
                      {formatPrice(order.total)}
                      {order.discountTotal > 0 && (
                        <p className="text-[10px] font-normal text-brand">−{formatPrice(order.discountTotal)}</p>
                      )}
                    </td>
                    <td>
                      <PaymentBadge status={order.paymentStatus} />
                    </td>
                    <td>
                      <FulfillmentBadge status={order.fulfillmentStatus} />
                    </td>
                    <td className="text-fg-muted tabular-nums">{order.itemCount ?? "—"}</td>
                    <td className="min-w-28">
                      <p className="font-medium text-fg">{order.city}</p>
                      <p className="truncate text-[10.5px] text-fg-subtle">{order.province}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/orders"
          params={{
            tab: tab === "all" ? undefined : tab,
            q: params.q,
            payment: paymentFilter === "all" ? undefined : paymentFilter,
            fulfillment: fulfillmentFilter === "all" ? undefined : fulfillmentFilter,
            sort: sort === "date-desc" ? undefined : sort,
          }}
          page={currentPage}
          totalPages={totalPages}
        />
      </Card>
    </div>
  );
}

export default function AdminOrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
