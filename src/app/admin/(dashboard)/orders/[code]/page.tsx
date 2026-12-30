import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import {
  Archive,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  customers,
  orderEvents,
  orderItems,
  orders,
  products,
  type OrderStatus,
} from "@/lib/db/schema";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/site";
import {
  addOrderNoteAction,
  archiveOrderAction,
  updateFulfillmentAction,
  updateOrderStatusAction,
  updatePaymentStatusAction,
} from "../../../actions";
import {
  Avatar,
  Card,
  CardHeader,
  FulfillmentBadge,
  OrderStatusBadge,
  PageHeader,
  PaymentBadge,
  Timeline,
  formatDateTime,
} from "../../admin-ui";

export const metadata: Metadata = { title: "Order" };

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

function OrderSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-5 w-28 rounded bg-surface-2" />
      <div className="mt-4 h-10 w-52 rounded-lg bg-surface-2" />
      <div className="mt-7 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="h-96 rounded-2xl bg-surface-2" />
        <div className="h-96 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

async function OrderDetailContent({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const { code } = await params;

  const [order] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!order) notFound();

  const [items, events, customer] = await Promise.all([
    db
      .select({
        item: orderItems,
        productSlug: products.slug,
      })
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id)),
    db
      .select()
      .from(orderEvents)
      .where(eq(orderEvents.orderId, order.id))
      .orderBy(desc(orderEvents.createdAt)),
    order.customerId
      ? db.select().from(customers).where(eq(customers.id, order.customerId)).limit(1)
      : Promise.resolve([]),
  ]);

  const wa = whatsappLink(
    process.env.WHATSAPP_NUMBER ?? WHATSAPP_NUMBER,
    `Assalam-o-Alaikum ${order.customerName}! Your IRZA order ${order.code} (${formatPrice(order.total)}) is ${order.status}.`
  );
  const address = [order.address, order.city, order.province, order.postalCode].filter(Boolean).join(", ");
  const tags = (order.tags ?? []) as string[];
  const itemCount = items.reduce((sum, row) => sum + row.item.quantity, 0);

  return (
    <div>
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted hover:text-fg">
        ← All orders
      </Link>

      <PageHeader
        eyebrow="Order"
        title={order.code}
        description={
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentBadge status={order.paymentStatus} />
            <FulfillmentBadge status={order.fulfillmentStatus} />
            <span className="text-[11.5px] text-fg-subtle">
              Placed {formatDateTime(order.createdAt)} · {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </div>
        }
        actions={
          <>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-ghost text-[#25D366]">
              WhatsApp customer <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <details className="relative">
              <summary className="admin-btn admin-btn-ghost cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <MoreHorizontal className="h-4 w-4" /> More
              </summary>
              <div className="absolute end-0 top-[calc(100%+8px)] z-40 w-56 overflow-hidden rounded-xl border border-border bg-bg-elevated p-1.5 shadow-2xl">
                <form action={updateOrderStatusAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="code" value={order.code} />
                  <input type="hidden" name="status" value="cancelled" />
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-[12px] font-medium text-danger hover:bg-danger/10"
                  >
                    Cancel order
                  </button>
                </form>
                <form action={archiveOrderAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="code" value={order.code} />
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-[12px] font-medium text-fg-muted hover:bg-surface-2 hover:text-fg"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive order
                  </button>
                </form>
                <Link
                  href={`/admin/orders?q=${order.code}`}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-fg-muted hover:bg-surface-2 hover:text-fg"
                >
                  <Copy className="h-3.5 w-3.5" /> Find in list
                </Link>
              </div>
            </details>
          </>
        }
      />

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Card padded={false} className="overflow-hidden">
            <CardHeader
              title="Order items"
              description={`${itemCount} units · ${order.channel} channel`}
              action={
                <form action={updateOrderStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="code" value={order.code} />
                  <select name="status" defaultValue={order.status} className="admin-select h-8 w-auto text-[11px]" aria-label="Order status">
                    {STATUSES.map((status) => (
                      <option key={status} value={status} className="capitalize">
                        {status}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                    Update
                  </button>
                </form>
              }
            />
            <ul className="divide-y divide-border">
              {items.map(({ item, productSlug }) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="admin-thumb flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-[#f7efdd]">
                    {item.imageSnapshot ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageSnapshot} alt="" className="h-full w-full object-contain p-0.5" />
                    ) : (
                      <ShoppingBag className="h-4 w-4 text-[#8a7a5d]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-fg">
                      {productSlug ? (
                        <Link href={`/admin/products/${productSlug}`} className="hover:text-brand hover:underline">
                          {(item.nameSnapshot as { en?: string }).en}
                        </Link>
                      ) : (
                        (item.nameSnapshot as { en?: string }).en
                      )}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-fg-subtle">
                      {item.variantSnapshot
                        ? `${(item.variantSnapshot as { en?: string }).en} · `
                        : ""}
                      SKU not recorded
                    </p>
                  </div>
                  <div className="text-end text-[12px]">
                    <p className="text-fg-muted tabular-nums">
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                    <p className="font-semibold text-fg tabular-nums">{formatPrice(item.lineTotal)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-border bg-surface-2/30 px-5 py-4 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-fg-muted">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-brand">
                  <dt>Discount {order.discountCode ? `(${order.discountCode})` : ""}</dt>
                  <dd className="tabular-nums">−{formatPrice(order.discountTotal)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-fg-muted">Delivery</dt>
                <dd className="tabular-nums">
                  {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-[14px] font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.total)}</dd>
              </div>
              <div className="flex justify-between text-[11px] text-fg-subtle">
                <dt>Payment method</dt>
                <dd className="uppercase">{order.paymentMethod}</dd>
              </div>
            </dl>
          </Card>

          <Card padded={false} className="overflow-hidden">
            <CardHeader title="Timeline" description="Every status, payment and fulfillment change" />
            <Timeline
              items={events.map((event) => ({
                title: event.message,
                detail: `${event.actor === "admin" ? "Store team" : event.actor} · ${event.type.replaceAll("_", " ")}`,
                at: event.createdAt,
                tone:
                  event.type === "payment"
                    ? "success"
                    : event.type === "fulfillment"
                      ? "success"
                      : event.type === "status"
                        ? "warning"
                        : "neutral",
              }))}
            />

            <form action={addOrderNoteAction} className="border-t border-border p-5">
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="code" value={order.code} />
              <label htmlFor="note" className="admin-label">
                Add an internal note
              </label>
              <textarea
                id="note"
                name="note"
                rows={2}
                required
                placeholder="Called customer, confirmed delivery for tomorrow…"
                className="admin-textarea"
              />
              <div className="mt-2 flex justify-end">
                <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                  Add note
                </button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-5">
          <Card padded={false} className="overflow-hidden">
            <CardHeader title="Payment" description={`${order.paymentMethod.toUpperCase()} · ${formatPrice(order.total)}`} action={<PaymentBadge status={order.paymentStatus} />} />
            <div className="space-y-3 px-5 py-4">
              <div className="admin-info-row">
                <span>Payment status</span>
                <span className="capitalize">{order.paymentStatus.replaceAll("_", " ")}</span>
              </div>
              <div className="admin-info-row">
                <span>Paid at</span>
                <span>{order.paidAt ? formatDateTime(order.paidAt) : "Not paid"}</span>
              </div>
              <form action={updatePaymentStatusAction} className="flex gap-2 pt-1">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="code" value={order.code} />
                <select name="paymentStatus" defaultValue={order.paymentStatus} className="admin-select h-9 flex-1 text-xs" aria-label="Payment status">
                  <option value="pending">Payment pending</option>
                  <option value="paid">Paid</option>
                  <option value="partially_refunded">Partially refunded</option>
                  <option value="refunded">Refunded</option>
                </select>
                <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                  Save
                </button>
              </form>
            </div>
          </Card>

          <Card padded={false} className="overflow-hidden">
            <CardHeader
              title="Fulfillment"
              description={order.trackingNumber ? `Tracking ${order.trackingNumber}` : "No tracking added"}
              action={<FulfillmentBadge status={order.fulfillmentStatus} />}
            />
            <div className="space-y-3 px-5 py-4">
              <div className="admin-info-row">
                <span>Fulfilled at</span>
                <span>{order.fulfilledAt ? formatDateTime(order.fulfilledAt) : "—"}</span>
              </div>
              <form action={updateFulfillmentAction} className="space-y-2 pt-1">
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="code" value={order.code} />
                <select name="fulfillmentStatus" defaultValue={order.fulfillmentStatus} className="admin-select h-9 text-xs" aria-label="Fulfillment status">
                  <option value="unfulfilled">Unfulfilled</option>
                  <option value="partial">Partially fulfilled</option>
                  <option value="fulfilled">Fulfilled</option>
                  <option value="restocked">Restocked</option>
                </select>
                <input
                  name="trackingNumber"
                  defaultValue={order.trackingNumber ?? ""}
                  placeholder="Tracking number (optional)"
                  className="admin-input h-9 text-xs"
                />
                <input
                  name="trackingUrl"
                  defaultValue={order.trackingUrl ?? ""}
                  placeholder="Tracking URL (optional)"
                  className="admin-input h-9 text-xs"
                />
                <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm w-full">
                  <Truck className="h-3.5 w-3.5" /> Update fulfillment
                </button>
              </form>
            </div>
          </Card>

          <Card padded={false} className="overflow-hidden">
            <CardHeader
              title="Customer"
              action={
                customer[0] ? (
                  <Link href={`/admin/customers/${customer[0].id}`} className="text-[11px] font-semibold text-brand hover:underline">
                    Profile
                  </Link>
                ) : null
              }
            />
            <div className="px-5 py-4">
              <div className="flex items-center gap-3">
                <Avatar name={order.customerName} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-fg">{order.customerName}</p>
                  <p className="text-[10.5px] text-fg-subtle">
                    {customer[0] ? `${customer[0].ordersCount} orders · ${formatPrice(customer[0].totalSpent)} lifetime` : "First-time customer"}
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-2.5 text-[12px]">
                <a href={`tel:${order.phone}`} className="flex items-center gap-2 text-fg-muted hover:text-fg">
                  <Phone className="h-3.5 w-3.5" /> <span dir="ltr">{order.phone}</span>
                </a>
                {order.email && (
                  <a href={`mailto:${order.email}`} className="flex items-center gap-2 break-all text-fg-muted hover:text-fg">
                    <Mail className="h-3.5 w-3.5 shrink-0" /> {order.email}
                  </a>
                )}
                <p className="flex items-start gap-2 text-fg-muted">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> <span className="leading-relaxed">{address}</span>
                </p>
              </div>
              {order.notes && (
                <div className="mt-4 rounded-lg border border-gold/25 bg-gold-soft/50 px-3 py-2.5">
                  <p className="text-[9.5px] font-semibold tracking-wide text-gold-strong uppercase">Customer note</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-fg-muted">{order.notes}</p>
                </div>
              )}
              {tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span key={tag} className="admin-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {order.archived && (
            <Card className="border-gold/30 bg-gold-soft/40">
              <p className="flex items-center gap-2 text-[12px] font-medium text-gold-strong">
                <CheckCircle2 className="h-4 w-4" /> This order is archived.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage({ params }: { params: Promise<{ code: string }> }) {
  return (
    <Suspense fallback={<OrderSkeleton />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
