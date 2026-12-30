import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { and, asc, desc, gte, like, lte, or, sql, type SQL } from "drizzle-orm";
import { Download, Mail, MessageCircle, Plus, Users } from "lucide-react";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema";
import { startOfDaysAgo } from "@/lib/admin/metrics";
import { formatPrice } from "@/lib/utils";
import {
  AdminSearch,
  AdminTabs,
  Avatar,
  buildAdminHref,
  Card,
  CustomerSegmentBadge,
  EmptyState,
  formatDate,
  PageHeader,
  Pagination,
  relativeTime,
} from "../admin-ui";

export const metadata: Metadata = { title: "Customers" };

const PAGE_SIZE = 20;
const TABS = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "returning", label: "Returning" },
  { key: "vip", label: "VIP" },
  { key: "at-risk", label: "At risk" },
] as const;

type TabKey = (typeof TABS)[number]["key"];
type SearchParams = {
  tab?: string;
  q?: string;
  sort?: string;
  page?: string;
};

function CustomersSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-56 rounded-lg bg-surface-2" />
      <div className="mt-6 h-20 rounded-xl bg-surface-2" />
      <div className="mt-4 h-96 rounded-xl bg-surface-2" />
    </div>
  );
}

async function CustomersContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const tab = (TABS.find((item) => item.key === params.tab)?.key ?? "all") as TabKey;
  const query = params.q?.trim() ?? "";
  const sort = params.sort ?? "spent";
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const atRiskCutoff = startOfDaysAgo(45);

  const conditions: SQL[] = [];
  if (query) {
    const term = `%${query.replaceAll("%", "").replaceAll("_", "")}%`;
    const search = or(
      like(customers.name, term),
      like(customers.email, term),
      like(customers.phone, term),
      like(customers.city, term)
    );
    if (search) conditions.push(search);
  }
  if (tab === "new") conditions.push(sql`${customers.ordersCount} <= 1`);
  if (tab === "returning") conditions.push(gte(customers.ordersCount, 2));
  if (tab === "vip") conditions.push(sql`(${customers.totalSpent} >= 20000 OR ${customers.ordersCount} >= 4)`);
  if (tab === "at-risk") {
    conditions.push(and(gte(customers.ordersCount, 1), lte(customers.lastOrderAt, atRiskCutoff))!);
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const orderBy =
    sort === "orders"
      ? desc(customers.ordersCount)
      : sort === "recent"
        ? desc(customers.lastOrderAt)
        : sort === "name"
          ? asc(customers.name)
          : desc(customers.totalSpent);

  const [rows, totalRow, allRow, newRow, returningRow, vipRow, riskRow] = await Promise.all([
    db
      .select()
      .from(customers)
      .where(where)
      .orderBy(orderBy)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: sql<number>`count(*)` }).from(customers).where(where),
    db.select({ n: sql<number>`count(*)` }).from(customers),
    db.select({ n: sql<number>`count(*)` }).from(customers).where(sql`${customers.ordersCount} <= 1`),
    db.select({ n: sql<number>`count(*)` }).from(customers).where(gte(customers.ordersCount, 2)),
    db
      .select({ n: sql<number>`count(*)` })
      .from(customers)
      .where(sql`(${customers.totalSpent} >= 20000 OR ${customers.ordersCount} >= 4)`),
    db
      .select({ n: sql<number>`count(*)` })
      .from(customers)
      .where(and(gte(customers.ordersCount, 1), lte(customers.lastOrderAt, atRiskCutoff))),
  ]);

  const counts: Record<TabKey, number> = {
    all: Number(allRow[0]?.n ?? 0),
    new: Number(newRow[0]?.n ?? 0),
    returning: Number(returningRow[0]?.n ?? 0),
    vip: Number(vipRow[0]?.n ?? 0),
    "at-risk": Number(riskRow[0]?.n ?? 0),
  };
  const total = Number(totalRow[0]?.n ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const queryParams: Record<string, string | undefined> = {
    tab: tab === "all" ? undefined : tab,
    q: query || undefined,
    sort: sort === "spent" ? undefined : sort,
  };

  return (
    <div>
      <PageHeader
        eyebrow="Customers"
        title="Customers"
        description="Every buyer, their value, purchase rhythm and latest activity."
        actions={
          <>
            <Link href="/admin/customers?sort=recent" className="admin-btn admin-btn-ghost">
              <Users className="h-3.5 w-3.5" /> Recent buyers
            </Link>
            <Link href="/admin/analytics" className="admin-btn admin-btn-primary">
              <Plus className="h-3.5 w-3.5" /> Customer analytics
            </Link>
          </>
        }
      />

      <Card className="mt-6" padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <AdminTabs
            items={TABS.map((item) => ({ ...item, count: counts[item.key] }))}
            active={tab}
            basePath="/admin/customers"
            params={{ q: query || undefined, sort: sort === "spent" ? undefined : sort }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <AdminSearch
              action="/admin/customers"
              query={query}
              placeholder="Search name, phone, email…"
              params={{ tab: tab === "all" ? undefined : tab, sort: sort === "spent" ? undefined : sort }}
            />
            <Link
              href={buildAdminHref("/admin/customers/export", queryParams)}
              className="admin-btn admin-btn-ghost admin-btn-sm"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-2/40 px-4 py-2.5">
          <p className="text-[11px] text-fg-subtle">
            <span className="font-semibold text-fg">{total.toLocaleString("en-PK")}</span> customers
            {query ? ` matching “${query}”` : ""}
          </p>
          <div className="flex items-center gap-1 text-[11px]">
            <span className="text-fg-subtle">Sort</span>
            {[
              ["spent", "Top spend"],
              ["recent", "Recent"],
              ["orders", "Orders"],
              ["name", "Name"],
            ].map(([key, label]) => (
              <Link
                key={key}
                href={buildAdminHref("/admin/customers", { ...queryParams, tab: tab === "all" ? undefined : tab, q: query || undefined }, { sort: key === "spent" ? undefined : key, page: undefined })}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  sort === key ? "bg-brand-soft text-brand" : "text-fg-muted hover:bg-surface-2 hover:text-fg"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="No customers in this segment"
            description="Try a different segment or clear the search. New storefront orders will appear here automatically."
            icon={<Users className="h-5 w-5" />}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table min-w-[980px]">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Location</th>
                  <th className="text-end">Orders</th>
                  <th className="text-end">Total spent</th>
                  <th className="text-end">AOV</th>
                  <th>Last order</th>
                  <th>Segment</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((customer) => {
                  const aov = customer.ordersCount > 0 ? Math.round(customer.totalSpent / customer.ordersCount) : 0;
                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={customer.name} size="sm" />
                          <div className="min-w-0">
                            <Link href={`/admin/customers/${customer.id}`} className="block truncate font-medium text-fg hover:text-brand">
                              {customer.name}
                            </Link>
                            <p className="text-[11px] text-fg-subtle">
                              Since {formatDate(customer.firstOrderAt ?? customer.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-1 text-[11.5px]">
                          <a href={`tel:${customer.phone}`} className="flex items-center gap-1 text-fg-muted hover:text-brand" dir="ltr">
                            <MessageCircle className="h-3 w-3" /> {customer.phone}
                          </a>
                          {customer.email && (
                            <a href={`mailto:${customer.email}`} className="flex items-center gap-1 text-fg-subtle hover:text-brand">
                              <Mail className="h-3 w-3" /> <span className="max-w-[11rem] truncate">{customer.email}</span>
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="text-fg-muted">
                        <p>{customer.city ?? "—"}</p>
                        <p className="text-[11px] text-fg-subtle">{customer.province ?? ""}</p>
                      </td>
                      <td className="text-end font-medium tabular-nums">{customer.ordersCount}</td>
                      <td className="text-end font-semibold tabular-nums">{formatPrice(customer.totalSpent)}</td>
                      <td className="text-end text-fg-muted tabular-nums">{formatPrice(aov)}</td>
                      <td className="text-fg-muted">
                        {customer.lastOrderAt ? (
                          <>
                            <p>{formatDate(customer.lastOrderAt)}</p>
                            <p className="text-[11px] text-fg-subtle">
                              {relativeTime(customer.lastOrderAt)}
                            </p>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <CustomerSegmentBadge
                          ordersCount={customer.ordersCount}
                          totalSpent={customer.totalSpent}
                          lastOrderAt={customer.lastOrderAt}
                        />
                      </td>
                      <td className="text-end">
                        <Link href={`/admin/customers/${customer.id}`} className="text-[11px] font-semibold text-brand hover:underline">
                          View →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination basePath="/admin/customers" params={queryParams} page={page} totalPages={totalPages} />
      </Card>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[10.5px] text-fg-subtle">
        <span><strong className="text-fg-muted">VIP</strong> Rs. 20,000+ lifetime or 4+ orders</span>
        <span><strong className="text-fg-muted">At risk</strong> no order in 45 days</span>
        <span><strong className="text-fg-muted">Returning</strong> 2+ orders</span>
        <span>Segments update from live order history.</span>
      </div>
    </div>
  );
}

export default function CustomersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<CustomersSkeleton />}>
      <CustomersContent searchParams={searchParams} />
    </Suspense>
  );
}
