import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { BadgePercent, CircleDollarSign, Pause, Play, Plus, Trash2, TicketPercent, X } from "lucide-react";
import { db } from "@/lib/db";
import { discounts, orders } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import { deleteDiscountAction, toggleDiscountAction } from "../../actions";
import { Badge, Card, CardHeader, EmptyState, PageHeader, formatDateTime, type Tone } from "../admin-ui";
import { DiscountForm } from "./discount-form";

export const metadata: Metadata = { title: "Discounts" };

type SearchParams = { edit?: string; new?: string };

function DiscountsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-56 rounded-lg bg-surface-2" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-surface-2" />)}
      </div>
      <div className="mt-5 h-96 rounded-xl bg-surface-2" />
    </div>
  );
}

function discountLabel(type: string, value: number): string {
  if (type === "percentage") return `${value}% off`;
  if (type === "fixed") return `${formatPrice(value)} off`;
  return "Free delivery";
}

const STATUS_TONE: Record<string, Tone> = {
  active: "success",
  scheduled: "info",
  expired: "neutral",
  draft: "warning",
};

async function DiscountsContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const editId = Number(params.edit ?? 0);

  const [rows, totals, activeRow, discountRevenue, editing] = await Promise.all([
    db.select().from(discounts).orderBy(desc(discounts.createdAt)),
    db.select({ n: sql<number>`count(*)`, redemptions: sql<number>`coalesce(sum(${discounts.usedCount}), 0)` }).from(discounts),
    db.select({ n: sql<number>`count(*)` }).from(discounts).where(eq(discounts.status, "active")),
    db
      .select({ total: sql<number>`coalesce(sum(${orders.discountTotal}), 0)`, n: sql<number>`count(*)` })
      .from(orders)
      .where(sql`${orders.discountTotal} > 0`),
    editId
      ? db.select().from(discounts).where(eq(discounts.id, editId)).limit(1)
      : Promise.resolve([]),
  ]);

  const totalCount = Number(totals[0]?.n ?? 0);
  const redemptions = Number(totals[0]?.redemptions ?? 0);
  const activeCount = Number(activeRow[0]?.n ?? 0);
  const revenueGiven = Number(discountRevenue[0]?.total ?? 0);
  const discountOrders = Number(discountRevenue[0]?.n ?? 0);
  const editingDiscount = editing[0];

  return (
    <div>
      <PageHeader
        eyebrow="Growth"
        title="Discounts"
        description="Codes, automatic offers and delivery promotions."
        actions={
          <>
            <Link href="/admin/analytics" className="admin-btn admin-btn-ghost">
              <BadgePercent className="h-3.5 w-3.5" /> Performance
            </Link>
            <Link href="/admin/discounts?new=1" className="admin-btn admin-btn-primary">
              <Plus className="h-3.5 w-3.5" /> New discount
            </Link>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><TicketPercent className="h-5 w-5" /></span>
          <div><p className="admin-eyebrow">Total codes</p><p className="mt-1 text-xl font-semibold tabular-nums">{totalCount}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-strong"><Play className="h-5 w-5" /></span>
          <div><p className="admin-eyebrow">Active</p><p className="mt-1 text-xl font-semibold tabular-nums">{activeCount}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><BadgePercent className="h-5 w-5" /></span>
          <div><p className="admin-eyebrow">Redemptions</p><p className="mt-1 text-xl font-semibold tabular-nums">{redemptions}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-fg-muted"><CircleDollarSign className="h-5 w-5" /></span>
          <div><p className="admin-eyebrow">Discount given</p><p className="mt-1 text-xl font-semibold tabular-nums">{formatPrice(revenueGiven)}</p><p className="text-[10px] text-fg-subtle">{discountOrders} orders</p></div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card padded={false}>
          <CardHeader title="All discounts" description="Pause a code without deleting its history." />
          {rows.length === 0 ? (
            <EmptyState
              title="No discounts yet"
              description="Create a welcome code or a free-delivery threshold to bring customers back."
              icon={<TicketPercent className="h-5 w-5" />}
              action={<Link href="/admin/discounts?new=1" className="admin-btn admin-btn-primary admin-btn-sm">Create your first discount</Link>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table min-w-[860px]">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Offer</th>
                    <th>Status</th>
                    <th className="text-end">Min. order</th>
                    <th className="text-end">Used</th>
                    <th>Window</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((discount) => (
                    <tr key={discount.id}>
                      <td>
                        <p className="admin-code text-[12px]">{discount.code}</p>
                        {discount.description && <p className="mt-0.5 max-w-[13rem] truncate text-[10.5px] text-fg-subtle">{discount.description}</p>}
                      </td>
                      <td>
                        <p className="font-medium">{discountLabel(discount.type, discount.value)}</p>
                      </td>
                      <td><Badge tone={STATUS_TONE[discount.status] ?? "neutral"} dot>{discount.status}</Badge></td>
                      <td className="text-end text-fg-muted tabular-nums">{discount.minSubtotal ? formatPrice(discount.minSubtotal) : "—"}</td>
                      <td className="text-end tabular-nums">
                        <span className="font-medium">{discount.usedCount}</span>
                        <span className="text-fg-subtle">{discount.usageLimit ? ` / ${discount.usageLimit}` : " / ∞"}</span>
                      </td>
                      <td className="text-[11px] text-fg-muted">
                        <p>{discount.startsAt ? formatDateTime(discount.startsAt) : "Anytime"}</p>
                        <p className="text-fg-subtle">to {discount.endsAt ? formatDateTime(discount.endsAt) : "forever"}</p>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/admin/discounts?edit=${discount.id}`} className="admin-btn admin-btn-ghost admin-btn-sm">Edit</Link>
                          <form action={toggleDiscountAction}>
                            <input type="hidden" name="id" value={discount.id} />
                            <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm" title={discount.status === "active" ? "Pause" : "Activate"}>
                              {discount.status === "active" ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            </button>
                          </form>
                          <form action={deleteDiscountAction}>
                            <input type="hidden" name="id" value={discount.id} />
                            <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm text-danger" title="Delete discount">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="admin-eyebrow">{editingDiscount ? "Editing" : "Create"}</p>
                <h2 className="mt-1 text-[15px] font-semibold text-fg">{editingDiscount ? editingDiscount.code : "New discount"}</h2>
              </div>
              {(editingDiscount || params.new) && (
                <Link href="/admin/discounts" className="admin-btn admin-btn-ghost admin-btn-sm"><X className="h-3.5 w-3.5" /> Close</Link>
              )}
            </div>
            <DiscountForm
              key={editingDiscount?.id ?? "new"}
              discount={
                editingDiscount
                  ? {
                      id: editingDiscount.id,
                      code: editingDiscount.code,
                      description: editingDiscount.description,
                      type: editingDiscount.type,
                      value: editingDiscount.value,
                      minSubtotal: editingDiscount.minSubtotal,
                      usageLimit: editingDiscount.usageLimit,
                      status: editingDiscount.status,
                      startsAt: editingDiscount.startsAt,
                      endsAt: editingDiscount.endsAt,
                    }
                  : undefined
              }
            />
          </Card>

          <Card>
            <CardHeader title="Discount playbook" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" />
            <ul className="space-y-3 text-[12px] leading-relaxed text-fg-muted">
              <li><strong className="text-fg">Welcome code.</strong> 10% off with no minimum converts first-time visitors.</li>
              <li><strong className="text-fg">Free delivery.</strong> Set a minimum above your AOV to lift basket size.</li>
              <li><strong className="text-fg">VIP thank-you.</strong> Fixed Rs. 500 off for repeat buyers, limited to 50 uses.</li>
              <li><strong className="text-fg">Pause, don&apos;t delete.</strong> Paused codes keep redemption history for reporting.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DiscountsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<DiscountsSkeleton />}>
      <DiscountsContent searchParams={searchParams} />
    </Suspense>
  );
}
