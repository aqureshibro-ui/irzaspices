import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import {
  ArrowLeft,
  AtSign,
  CheckCircle2,
  ExternalLink,
  Eye,
  Loader2,
  MousePointerClick,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { db } from "@/lib/db";
import { customerEvents, customers, orders, visitors } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import { deleteVisitorAction, updateVisitorAction } from "../../../actions";
import {
  Badge,
  Card,
  CardHeader,
  KpiCard,
  PageHeader,
  Timeline,
  formatDate,
  formatDateTime,
  relativeTime,
  type Tone,
} from "../../admin-ui";

export const metadata: Metadata = { title: "Visitor" };

type Params = { id: string };

const EVENT_LABEL: Record<string, string> = {
  page_view: "Viewed a page",
  product_view: "Viewed a product",
  add_to_cart: "Added to cart",
  checkout_started: "Started checkout",
  checkout_completed: "Completed checkout",
  order_placed: "Placed an order",
  whatsapp_clicked: "Opened WhatsApp",
  search: "Searched the store",
  email_captured: "Email captured",
};

const EVENT_TONE: Record<string, Tone> = {
  order_placed: "success",
  checkout_completed: "success",
  checkout_started: "info",
  add_to_cart: "gold",
  product_view: "neutral",
  page_view: "neutral",
  whatsapp_clicked: "info",
  email_captured: "success",
};

function stage(events: Array<{ type: string }>): { label: string; tone: Tone; detail: string } {
  if (events.some((event) => event.type === "order_placed" || event.type === "checkout_completed")) {
    return { label: "Converted", tone: "success", detail: "Completed an order in this session." };
  }
  if (events.some((event) => event.type === "checkout_started")) {
    return { label: "Checkout drop-off", tone: "danger", detail: "Reached checkout but did not complete the order." };
  }
  if (events.some((event) => event.type === "add_to_cart")) {
    return { label: "Cart drop-off", tone: "warning", detail: "Added a product to the cart but did not reach checkout." };
  }
  if (events.some((event) => event.type === "product_view")) {
    return { label: "Product interest", tone: "info", detail: "Viewed products but did not add anything to the cart." };
  }
  return { label: "Browsing", tone: "neutral", detail: "Browsing pages without product-level intent yet." };
}

function VisitorSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-64 rounded-lg bg-surface-2" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-surface-2" />)}
      </div>
      <div className="mt-5 h-96 rounded-xl bg-surface-2" />
    </div>
  );
}

async function VisitorDetailContent({ params }: { params: Promise<Params> }) {
  await connection();
  const { id } = await params;
  const visitorId = Number(id);
  if (!Number.isInteger(visitorId) || visitorId <= 0) notFound();

  const [visitor] = await db.select().from(visitors).where(eq(visitors.id, visitorId)).limit(1);
  if (!visitor) notFound();

  const [events, customer, customerOrders] = await Promise.all([
    db.select().from(customerEvents).where(eq(customerEvents.sessionId, visitor.sessionId)).orderBy(desc(customerEvents.createdAt)),
    visitor.customerId ? db.select().from(customers).where(eq(customers.id, visitor.customerId)).limit(1) : Promise.resolve([]),
    visitor.customerId ? db.select().from(orders).where(eq(orders.customerId, visitor.customerId)).orderBy(desc(orders.createdAt)).limit(3) : Promise.resolve([]),
  ]);

  const currentStage = stage(events);
  const score = Math.min(100, Math.max(0, visitor.interestScore));
  const productViews = new Map<string, number>();
  for (const event of events) {
    if (event.type !== "product_view" && event.type !== "add_to_cart") continue;
    const name =
      (typeof event.metadata?.productName === "string" && event.metadata.productName) ||
      (typeof event.metadata?.slug === "string" && event.metadata.slug) ||
      event.label ||
      event.type;
    productViews.set(name, (productViews.get(name) ?? 0) + 1);
  }
  const topProducts = [...productViews.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pages = new Map<string, number>();
  for (const event of events) {
    const rawPath = event.metadata?.path;
    if (typeof rawPath !== "string") continue;
    pages.set(rawPath, (pages.get(rawPath) ?? 0) + 1);
  }
  const topPages = [...pages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const cartValue = events.reduce((sum, event) => sum + (typeof event.metadata?.value === "number" ? event.metadata.value : 0), 0);

  return (
    <div>
      <Link href="/admin/visitors" className="mb-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted hover:text-fg">
        <ArrowLeft className="h-3.5 w-3.5" /> All visitors
      </Link>
      <PageHeader
        eyebrow="Visitor journey"
        title={visitor.email ?? visitor.name ?? "Anonymous visitor"}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone={currentStage.tone} dot>{currentStage.label}</Badge>
            <span>Session {visitor.sessionId.slice(0, 16)}…</span>
            <span>· {visitor.device}</span>
            <span>· Last seen {relativeTime(visitor.lastSeenAt)}</span>
          </span>
        }
        actions={
          <>
            {visitor.customerId && <Link href={`/admin/customers/${visitor.customerId}`} className="admin-btn admin-btn-ghost"><ExternalLink className="h-3.5 w-3.5" /> Customer profile</Link>}
            <form action={deleteVisitorAction}>
              <input type="hidden" name="id" value={visitor.id} />
              <button type="submit" className="admin-btn admin-btn-ghost text-danger"><Trash2 className="h-3.5 w-3.5" /> Delete session</button>
            </form>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Interest score" value={`${score}/100`} hint={score >= 60 ? "High intent" : score >= 20 ? "Warm" : "Low intent"} icon={<MousePointerClick className="h-4 w-4" />} accent={score >= 60 ? "brand" : "gold"} />
        <KpiCard label="Events" value={String(events.length)} hint={`${topPages.length} pages`} icon={<Eye className="h-4 w-4" />} />
        <KpiCard label="Products viewed" value={String(productViews.size)} hint={topProducts[0]?.[0] ?? "No product view"} icon={<ShoppingBag className="h-4 w-4" />} />
        <KpiCard label="Cart value" value={cartValue ? formatPrice(cartValue) : "—"} hint="From cart events" icon={<CheckCircle2 className="h-4 w-4" />} accent="neutral" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card padded={false}>
          <CardHeader title="Session journey" description={`${events.length} events · ${formatDateTime(visitor.firstSeenAt)} to ${formatDateTime(visitor.lastSeenAt)}`} />
          <Timeline items={events.map((event) => ({
            title: EVENT_LABEL[event.type] ?? event.type.replaceAll("_", " "),
            detail: [event.label, typeof event.metadata?.path === "string" ? event.metadata.path : null].filter(Boolean).join(" · "),
            at: event.createdAt,
            tone: EVENT_TONE[event.type] ?? "neutral",
          }))} />
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Where they are in the funnel" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
            <div className="rounded-xl border border-border bg-surface-2/40 p-4">
              <div className="flex items-center gap-2">
                <Badge tone={currentStage.tone} dot>{currentStage.label}</Badge>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-fg-muted">{currentStage.detail}</p>
              <div className="mt-4 space-y-2">
                {[
                  ["Viewed products", events.some((event) => event.type === "product_view")],
                  ["Added to cart", events.some((event) => event.type === "add_to_cart")],
                  ["Started checkout", events.some((event) => event.type === "checkout_started")],
                  ["Ordered", events.some((event) => event.type === "order_placed" || event.type === "checkout_completed")],
                ].map(([label, done]) => (
                  <div key={String(label)} className="flex items-center justify-between text-[11.5px]">
                    <span className={done ? "text-fg" : "text-fg-subtle"}>{label}</span>
                    {done ? <CheckCircle2 className="h-3.5 w-3.5 text-brand" /> : <span className="text-fg-subtle">—</span>}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Captured contact" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" action={<AtSign className="h-4 w-4 text-brand" />} />
            <dl className="space-y-2 text-[12px]">
              <div className="admin-info-row"><dt>Email</dt><dd className="truncate">{visitor.email ?? "Not captured"}</dd></div>
              <div className="admin-info-row"><dt>Source</dt><dd>{visitor.emailSource ?? "—"}</dd></div>
              <div className="admin-info-row"><dt>Consent</dt><dd>{visitor.consent ? "Marketing consent" : "No consent"}</dd></div>
              <div className="admin-info-row"><dt>First landing</dt><dd className="max-w-[12rem] truncate">{visitor.firstLandingPage ?? "—"}</dd></div>
              <div className="admin-info-row"><dt>Referrer</dt><dd className="max-w-[12rem] truncate">{visitor.referrer ?? "Direct"}</dd></div>
            </dl>
            <form action={updateVisitorAction} className="mt-4 space-y-3 border-t border-border pt-4">
              <input type="hidden" name="id" value={visitor.id} />
              <label className="block"><span className="admin-label">Email</span><input name="email" type="email" defaultValue={visitor.email ?? ""} placeholder="visitor@example.com" className="admin-input" /></label>
              <label className="block"><span className="admin-label">Name</span><input name="name" defaultValue={visitor.name ?? ""} className="admin-input" /></label>
              <label className="flex items-center gap-2 text-[11.5px] text-fg-muted"><input type="checkbox" name="consent" defaultChecked={visitor.consent} className="admin-checkbox" /> Has marketing consent</label>
              <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm">Save contact</button>
            </form>
          </Card>

          <Card>
            <CardHeader title="Interested in" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
            {topProducts.length === 0 ? <p className="text-[11.5px] text-fg-subtle">No product-level activity yet.</p> : (
              <ul className="space-y-2">
                {topProducts.map(([name, views]) => (
                  <li key={name} className="flex items-center justify-between gap-3 text-[12px]"><span className="truncate text-fg-muted">{name}</span><span className="shrink-0 font-semibold tabular-nums">{views}×</span></li>
                ))}
              </ul>
            )}
          </Card>

          {customer[0] && (
            <Card>
              <CardHeader title="Customer record" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
              <Link href={`/admin/customers/${customer[0].id}`} className="block rounded-lg border border-border p-3 hover:bg-surface-2">
                <p className="text-[12.5px] font-semibold text-fg">{customer[0].name}</p>
                <p className="text-[11px] text-fg-subtle">{customer[0].ordersCount} orders · {formatPrice(customer[0].totalSpent)} lifetime</p>
                <p className="mt-1 text-[10px] text-fg-subtle">Last order {formatDate(customer[0].lastOrderAt)}</p>
              </Link>
              {customerOrders.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {customerOrders.map((order) => (
                    <li key={order.id}><Link href={`/admin/orders/${order.code}`} className="flex justify-between text-[11.5px] text-fg-muted hover:text-brand"><span className="admin-code">{order.code}</span><span>{formatPrice(order.total)}</span></Link></li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[10.5px] text-fg-subtle"><Loader2 className="h-3 w-3" /> Sessions are linked by `sessionId`; email capture is stored only after consent.</p>
    </div>
  );
}

export default function VisitorDetailPage({ params }: { params: Promise<Params> }) {
  return <Suspense fallback={<VisitorSkeleton />}><VisitorDetailContent params={params} /></Suspense>;
}
