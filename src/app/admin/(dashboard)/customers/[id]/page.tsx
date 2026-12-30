import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import {
  ArrowLeft,
  CalendarDays,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Repeat2,
  Tag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { db } from "@/lib/db";
import { customerEvents, customers, orderItems, orders } from "@/lib/db/schema";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { addCustomerNoteAction, updateCustomerAction } from "../../../actions";
import {
  Avatar,
  Card,
  CardHeader,
  CustomerSegmentBadge,
  EmptyState,
  formatDate,
  formatDateTime,
  KpiCard,
  MiniBars,
  OrderStatusBadge,
  PageHeader,
  Timeline,
  relativeTime,
  type Tone,
} from "../../admin-ui";

export const metadata: Metadata = { title: "Customer" };

type Params = { id: string };

function DetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-64 rounded-lg bg-surface-2" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-surface-2" />
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="h-96 rounded-xl bg-surface-2" />
        <div className="h-96 rounded-xl bg-surface-2" />
      </div>
    </div>
  );
}

const EVENT_LABELS: Record<string, string> = {
  page_view: "Visited the store",
  product_view: "Viewed a product",
  add_to_cart: "Added to cart",
  checkout_started: "Started checkout",
  checkout_completed: "Completed checkout",
  order_placed: "Placed an order",
  whatsapp_clicked: "Opened WhatsApp",
  note: "Internal note",
};

const EVENT_TONES: Record<string, Tone> = {
  order_placed: "success",
  checkout_completed: "success",
  checkout_started: "info",
  add_to_cart: "gold",
  product_view: "neutral",
  page_view: "neutral",
  whatsapp_clicked: "info",
  note: "warning",
};

function behaviorSummary(rows: Array<{ createdAt: Date; total: number; status: string }>) {
  const paidOrders = rows.filter((order) => order.status !== "cancelled").sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  let avgDays: number | null = null;
  if (paidOrders.length >= 2) {
    let totalDays = 0;
    for (let i = 1; i < paidOrders.length; i++) {
      totalDays += (paidOrders[i]!.createdAt.getTime() - paidOrders[i - 1]!.createdAt.getTime()) / 86_400_000;
    }
    avgDays = totalDays / (paidOrders.length - 1);
  }

  const weekdays = new Map<string, number>();
  const slots = new Map<string, number>([
    ["Morning · 6–12", 0],
    ["Afternoon · 12–17", 0],
    ["Evening · 17–21", 0],
    ["Night · 21–6", 0],
  ]);
  for (const order of paidOrders) {
    const day = order.createdAt.toLocaleDateString("en-PK", { weekday: "long" });
    weekdays.set(day, (weekdays.get(day) ?? 0) + 1);
    const hour = order.createdAt.getHours();
    const slot =
      hour >= 6 && hour < 12
        ? "Morning · 6–12"
        : hour >= 12 && hour < 17
          ? "Afternoon · 12–17"
          : hour >= 17 && hour < 21
            ? "Evening · 17–21"
            : "Night · 21–6";
    slots.set(slot, (slots.get(slot) ?? 0) + 1);
  }
  const preferredDay = [...weekdays.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const preferredSlot = [...slots.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  const months: Array<{ label: string; value: number }> = [];
  const now = new Date();
  for (let offset = 5; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const spend = paidOrders
      .filter((order) => `${order.createdAt.getFullYear()}-${order.createdAt.getMonth()}` === key)
      .reduce((sum, order) => sum + order.total, 0);
    months.push({ label: date.toLocaleDateString("en-PK", { month: "short" }), value: spend });
  }

  return { paidOrders, avgDays, preferredDay, preferredSlot, months };
}

async function CustomerDetailContent({ params }: { params: Promise<Params> }) {
  await connection();
  const { id } = await params;
  const customerId = Number(id);
  if (!Number.isInteger(customerId) || customerId <= 0) notFound();

  const [customer] = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1);
  if (!customer) notFound();

  const [customerOrders, items, events] = await Promise.all([
    db.select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.createdAt)),
    db
      .select({
        orderId: orderItems.orderId,
        name: orderItems.nameSnapshot,
        variantKey: orderItems.variantKey,
        quantity: orderItems.quantity,
        lineTotal: orderItems.lineTotal,
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(eq(orders.customerId, customerId)),
    db
      .select()
      .from(customerEvents)
      .where(eq(customerEvents.customerId, customerId))
      .orderBy(desc(customerEvents.createdAt))
      .limit(50),
  ]);

  const { paidOrders, avgDays, preferredDay, preferredSlot, months } = behaviorSummary(customerOrders);
  const aov = paidOrders.length
    ? Math.round(paidOrders.reduce((sum, order) => sum + order.total, 0) / paidOrders.length)
    : 0;
  const cancelled = customerOrders.filter((order) => order.status === "cancelled").length;

  const productCounts = new Map<string, { qty: number; revenue: number }>();
  const packCounts = new Map<string, number>();
  const itemCounts = new Map<number, number>();
  for (const item of items) {
    itemCounts.set(item.orderId, (itemCounts.get(item.orderId) ?? 0) + item.quantity);
    const name = (item.name as { en: string }).en;
    const current = productCounts.get(name) ?? { qty: 0, revenue: 0 };
    current.qty += item.quantity;
    current.revenue += item.lineTotal;
    productCounts.set(name, current);
    const pack = item.variantKey ?? "Default pack";
    packCounts.set(pack, (packCounts.get(pack) ?? 0) + item.quantity);
  }
  const favoriteProduct = [...productCounts.entries()].sort((a, b) => b[1].qty - a[1].qty)[0];
  const favoritePack = [...packCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  const wa = whatsappLink(
    customer.phone,
    `Assalam-o-Alaikum ${customer.name}! A note from IRZA Spices — thank you for being with us.`
  );

  return (
    <div>
      <Link href="/admin/customers" className="mb-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted hover:text-fg">
        <ArrowLeft className="h-3.5 w-3.5" /> All customers
      </Link>

      <PageHeader
        eyebrow="Customer profile"
        title={customer.name}
        description={
          <span className="flex flex-wrap items-center gap-2.5">
            <CustomerSegmentBadge
              ordersCount={customer.ordersCount}
              totalSpent={customer.totalSpent}
              lastOrderAt={customer.lastOrderAt}
            />
            <span>Customer since {formatDate(customer.createdAt)}</span>
            {customer.lastOrderAt && <span>· Last order {relativeTime(customer.lastOrderAt)}</span>}
          </span>
        }
        actions={
          <>
            <a href={`mailto:${customer.email ?? ""}`} className="admin-btn admin-btn-ghost" aria-disabled={!customer.email}>
              <Mail className="h-3.5 w-3.5" /> Email
            </a>
            <a href={wa} target="_blank" rel="noreferrer" className="admin-btn admin-btn-primary">
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Lifetime value" value={formatPrice(customer.totalSpent)} hint={`${customer.ordersCount} orders`} icon={<Wallet className="h-4 w-4" />} />
        <KpiCard label="Average order" value={formatPrice(aov)} hint="Excludes cancelled" icon={<TrendingUp className="h-4 w-4" />} accent="gold" />
        <KpiCard label="Purchase rhythm" value={avgDays == null ? "First cycle" : `${Math.round(avgDays)}d`} hint={avgDays == null ? "Needs a second order" : "Between orders"} icon={<Repeat2 className="h-4 w-4" />} />
        <KpiCard label="Cancelled" value={String(cancelled)} hint={paidOrders.length ? `${Math.round((cancelled / customerOrders.length) * 100)}% of orders` : "No orders yet"} icon={<Package className="h-4 w-4" />} accent={cancelled > 0 ? "danger" : "neutral"} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Card padded={false}>
            <CardHeader
              title="Order history"
              description={`${customerOrders.length} orders · ${formatPrice(customer.totalSpent)} lifetime`}
              action={
                <Link href="/admin/orders" className="text-[11px] font-semibold text-brand hover:underline">
                  All orders →
                </Link>
              }
            />
            {customerOrders.length === 0 ? (
              <EmptyState title="No orders yet" description="This customer has not completed a checkout." icon={<Package className="h-5 w-5" />} />
            ) : (
              <div className="overflow-x-auto">
                <table className="admin-table min-w-[620px]">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th className="text-end">Items</th>
                      <th className="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerOrders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <Link href={`/admin/orders/${order.code}`} className="admin-code hover:text-brand">
                            {order.code}
                          </Link>
                        </td>
                        <td className="text-fg-muted">{formatDate(order.createdAt)}</td>
                        <td><OrderStatusBadge status={order.status} /></td>
                        <td className="text-end text-fg-muted tabular-nums">{itemCounts.get(order.id) ?? 0}</td>
                        <td className="text-end font-semibold tabular-nums">{formatPrice(order.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card padded={false}>
            <CardHeader title="Activity timeline" description="Storefront visits, cart events, orders and internal notes." />
            <Timeline
              items={events.map((event) => ({
                title: EVENT_LABELS[event.type] ?? event.type.replaceAll("_", " "),
                detail: event.label ?? undefined,
                at: event.createdAt,
                tone: EVENT_TONES[event.type] ?? "neutral",
              }))}
            />
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader title="Behavior insights" description="Derived from this customer's order history." className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
            <dl className="space-y-3">
              <div className="admin-info-row">
                <dt>Favourite product</dt>
                <dd>{favoriteProduct ? favoriteProduct[0] : "—"}</dd>
              </div>
              <div className="admin-info-row">
                <dt>Units bought</dt>
                <dd>{favoriteProduct ? `${favoriteProduct[1].qty} pouches` : "—"}</dd>
              </div>
              <div className="admin-info-row">
                <dt>Preferred pack</dt>
                <dd>{favoritePack ? `${favoritePack[0]} (${favoritePack[1]}×)` : "—"}</dd>
              </div>
              <div className="admin-info-row">
                <dt>Preferred day</dt>
                <dd>{preferredDay}</dd>
              </div>
              <div className="admin-info-row">
                <dt>Ordering window</dt>
                <dd>{preferredSlot}</dd>
              </div>
              <div className="admin-info-row">
                <dt>Repeat cycle</dt>
                <dd>{avgDays == null ? "No repeat yet" : `${Math.round(avgDays)} days`}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-fg-muted">Spend · last 6 months</p>
                <p className="text-[10px] text-fg-subtle">Peak {formatPrice(Math.max(0, ...months.map((month) => month.value)))}</p>
              </div>
              <div className="-mx-5 mt-3 sm:-mx-6">
                <MiniBars data={months} formatValue={formatPrice} />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Contact & profile" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
            <div className="mb-4 flex items-center gap-3">
              <Avatar name={customer.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-fg">{customer.name}</p>
                <p className="text-[11px] text-fg-subtle">#{customer.id} · {customer.locale.toUpperCase()}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-[12.5px]">
              <a href={`tel:${customer.phone}`} className="flex items-center gap-2 text-fg-muted hover:text-brand" dir="ltr">
                <Phone className="h-3.5 w-3.5 shrink-0" /> {customer.phone}
              </a>
              {customer.email && (
                <a href={`mailto:${customer.email}`} className="flex items-center gap-2 text-fg-muted hover:text-brand">
                  <Mail className="h-3.5 w-3.5 shrink-0" /> {customer.email}
                </a>
              )}
              <p className="flex items-start gap-2 text-fg-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{[customer.address, customer.city, customer.province, customer.postalCode].filter(Boolean).join(", ") || "No address on file"}</span>
              </p>
              <p className="flex items-center gap-2 text-fg-muted">
                <CalendarDays className="h-3.5 w-3.5 shrink-0" /> First order {formatDate(customer.firstOrderAt)}
              </p>
            </div>

            <form action={updateCustomerAction} className="mt-5 space-y-3 border-t border-border pt-4">
              <input type="hidden" name="id" value={customer.id} />
              <p className="admin-eyebrow">Edit profile</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="admin-label">Name</span>
                  <input name="name" defaultValue={customer.name} required className="admin-input" />
                </label>
                <label className="block">
                  <span className="admin-label">Phone</span>
                  <input name="phone" defaultValue={customer.phone} required className="admin-input" dir="ltr" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="admin-label">Email</span>
                  <input name="email" type="email" defaultValue={customer.email ?? ""} className="admin-input" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="admin-label">Address</span>
                  <input name="address" defaultValue={customer.address ?? ""} className="admin-input" />
                </label>
                <label className="block">
                  <span className="admin-label">City</span>
                  <input name="city" defaultValue={customer.city ?? ""} className="admin-input" />
                </label>
                <label className="block">
                  <span className="admin-label">Province</span>
                  <input name="province" defaultValue={customer.province ?? ""} className="admin-input" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="admin-label">Tags</span>
                  <input name="tags" defaultValue={customer.tags.join(", ")} placeholder="vip, lahore, bulk buyer" className="admin-input" />
                </label>
                <label className="flex items-center gap-2 text-[12px] text-fg-muted sm:col-span-2">
                  <input type="checkbox" name="marketingOptIn" defaultChecked={customer.marketingOptIn} className="admin-checkbox" />
                  Opted in to WhatsApp / email marketing
                </label>
              </div>
              <input type="hidden" name="postalCode" value={customer.postalCode ?? ""} />
              <textarea name="notes" defaultValue={customer.notes ?? ""} rows={3} placeholder="Allergies, delivery preferences, gifting notes…" className="admin-textarea" />
              <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm">Save customer</button>
            </form>
          </Card>

          <Card>
            <CardHeader title="Tags & notes" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
            <div className="flex flex-wrap gap-1.5">
              {customer.tags.length === 0 ? (
                <p className="text-[11px] text-fg-subtle">No tags yet. Add them in the profile form.</p>
              ) : (
                customer.tags.map((tag) => (
                  <span key={tag} className="admin-chip"><Tag className="h-3 w-3" /> {tag}</span>
                ))
              )}
            </div>
            {customer.notes && <p className="mt-3 rounded-lg bg-surface-2 p-3 text-[12px] leading-relaxed text-fg-muted">{customer.notes}</p>}
            <form action={addCustomerNoteAction} className="mt-4 space-y-2 border-t border-border pt-4">
              <input type="hidden" name="id" value={customer.id} />
              <label className="admin-label" htmlFor="customer-note">Add internal note</label>
              <textarea id="customer-note" name="note" rows={2} required placeholder="Called about delivery timing…" className="admin-textarea" />
              <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">Add note</button>
            </form>
          </Card>
        </div>
      </div>

      <p className="mt-4 text-[10.5px] text-fg-subtle">
        Behavior is calculated from order timestamps and line items. Browsing events are recorded when storefront tracking is enabled. Last sync {formatDateTime(new Date())}.
      </p>
    </div>
  );
}

export default function CustomerDetailPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CustomerDetailContent params={params} />
    </Suspense>
  );
}
