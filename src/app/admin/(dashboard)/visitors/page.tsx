import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { and, desc, gte, isNotNull, like, or, sql, type SQL } from "drizzle-orm";
import { Download, Eye, Mail, MousePointerClick, Users } from "lucide-react";
import { db } from "@/lib/db";
import { visitors } from "@/lib/db/schema";
import {
  AdminSearch,
  AdminTabs,
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Pagination,
  formatDateTime,
  relativeTime,
} from "../admin-ui";

export const metadata: Metadata = { title: "Visitors" };

const PAGE_SIZE = 25;
const TABS = [
  { key: "all", label: "All" },
  { key: "identified", label: "Identified" },
  { key: "hot", label: "High intent" },
  { key: "cooling", label: "Cooling" },
  { key: "anonymous", label: "Anonymous" },
] as const;
type TabKey = (typeof TABS)[number]["key"];
type SearchParams = { tab?: string; q?: string; page?: string };

function VisitorsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-56 rounded-lg bg-surface-2" />
      <div className="mt-6 h-20 rounded-xl bg-surface-2" />
      <div className="mt-4 h-96 rounded-xl bg-surface-2" />
    </div>
  );
}

async function VisitorsContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const tab = (TABS.find((item) => item.key === params.tab)?.key ?? "all") as TabKey;
  const query = (params.q ?? "").trim();
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const conditions: SQL[] = [];
  if (query) {
    const term = `%${query.replaceAll("%", "").replaceAll("_", "")}%`;
    const search = or(like(visitors.email, term), like(visitors.name, term), like(visitors.sessionId, term), like(visitors.lastPage, term));
    if (search) conditions.push(search);
  }
  if (tab === "identified") conditions.push(isNotNull(visitors.email));
  if (tab === "anonymous") conditions.push(sql`${visitors.email} IS NULL`);
  if (tab === "hot") conditions.push(gte(visitors.interestScore, 60));
  if (tab === "cooling") conditions.push(and(gte(visitors.interestScore, 1), sql`${visitors.interestScore} < 60`)!);
  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, totalRow, allRow, identifiedRow, hotRow, coolingRow, anonymousRow] = await Promise.all([
    db.select().from(visitors).where(where).orderBy(desc(visitors.lastSeenAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ n: sql<number>`count(*)` }).from(visitors).where(where),
    db.select({ n: sql<number>`count(*)` }).from(visitors),
    db.select({ n: sql<number>`count(*)` }).from(visitors).where(isNotNull(visitors.email)),
    db.select({ n: sql<number>`count(*)` }).from(visitors).where(gte(visitors.interestScore, 60)),
    db.select({ n: sql<number>`count(*)` }).from(visitors).where(and(gte(visitors.interestScore, 1), sql`${visitors.interestScore} < 60`)!),
    db.select({ n: sql<number>`count(*)` }).from(visitors).where(sql`${visitors.email} IS NULL`),
  ]);

  const counts: Record<TabKey, number> = {
    all: Number(allRow[0]?.n ?? 0),
    identified: Number(identifiedRow[0]?.n ?? 0),
    hot: Number(hotRow[0]?.n ?? 0),
    cooling: Number(coolingRow[0]?.n ?? 0),
    anonymous: Number(anonymousRow[0]?.n ?? 0),
  };
  const total = Number(totalRow[0]?.n ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const queryParams = { tab: tab === "all" ? undefined : tab, q: query || undefined };

  return (
    <div>
      <PageHeader
        eyebrow="Audience"
        title="Visitors"
        description="Anonymous sessions, captured emails and buying intent across the storefront."
        actions={
          <>
            <Link href="/admin/visitors/export" className="admin-btn admin-btn-ghost"><Download className="h-3.5 w-3.5" /> Export</Link>
            <Link href="/admin/analytics" className="admin-btn admin-btn-primary"><Eye className="h-3.5 w-3.5" /> Behavior analytics</Link>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Users className="h-5 w-5" /></span><div><p className="admin-eyebrow">Sessions</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.all}</p></div></Card>
        <Card className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-strong"><Mail className="h-5 w-5" /></span><div><p className="admin-eyebrow">Emails captured</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.identified}</p></div></Card>
        <Card className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><MousePointerClick className="h-5 w-5" /></span><div><p className="admin-eyebrow">High intent</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.hot}</p></div></Card>
        <Card className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-fg-muted"><Eye className="h-5 w-5" /></span><div><p className="admin-eyebrow">Anonymous</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.anonymous}</p></div></Card>
      </div>

      <Card className="mt-5" padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <AdminTabs items={TABS.map((item) => ({ ...item, count: counts[item.key] }))} active={tab} basePath="/admin/visitors" params={{ q: query || undefined }} />
          <AdminSearch action="/admin/visitors" query={query} placeholder="Search email, name, session, page…" params={{ tab: tab === "all" ? undefined : tab }} />
        </div>

        <div className="border-b border-border bg-surface-2/40 px-4 py-2.5 text-[11px] text-fg-subtle">
          <span className="font-semibold text-fg">{total.toLocaleString("en-PK")}</span> sessions · interest score combines views, carts, checkout and recency
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No visitor sessions yet" description="Storefront sessions will appear here once visitor tracking is enabled." icon={<Users className="h-5 w-5" />} />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table min-w-[1000px]">
              <thead>
                <tr><th>Visitor</th><th>Source</th><th>Device</th><th>Pages</th><th className="text-end">Events</th><th>Intent</th><th>Last seen</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((visitor) => {
                  const score = Math.min(100, Math.max(0, visitor.interestScore));
                  return (
                    <tr key={visitor.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold ${visitor.email ? "bg-brand-soft text-brand" : "bg-surface-2 text-fg-subtle"}`}>
                            {visitor.email ? visitor.email[0]?.toUpperCase() : "?"}
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/visitors/${visitor.id}`} className="block max-w-[15rem] truncate text-[12.5px] font-medium text-fg hover:text-brand">
                              {visitor.email ?? visitor.name ?? "Anonymous visitor"}
                            </Link>
                            <p className="max-w-[15rem] truncate text-[10.5px] text-fg-subtle">session {visitor.sessionId.slice(0, 12)}…</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-[11px] text-fg-muted"><p>{visitor.referrer ?? "Direct"}</p><p className="text-[10px] text-fg-subtle">{visitor.firstLandingPage ?? "/"}</p></td>
                      <td className="text-[11px] capitalize text-fg-muted">{visitor.device}</td>
                      <td className="max-w-[13rem] truncate text-[11px] text-fg-muted">{visitor.lastPage ?? "—"}</td>
                      <td className="text-end tabular-nums">{visitor.eventsCount}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2"><div className={`h-full rounded-full ${score >= 60 ? "bg-brand" : score >= 20 ? "bg-gold" : "bg-fg-subtle"}`} style={{ width: `${Math.max(3, score)}%` }} /></div>
                          <span className="text-[10px] font-semibold text-fg-muted tabular-nums">{score}</span>
                        </div>
                      </td>
                      <td className="text-[11px] text-fg-muted"><p>{relativeTime(visitor.lastSeenAt)}</p><p className="text-[10px] text-fg-subtle">{formatDateTime(visitor.lastSeenAt)}</p></td>
                      <td className="text-end"><Link href={`/admin/visitors/${visitor.id}`} className="text-[11px] font-semibold text-brand hover:underline">Journey →</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination basePath="/admin/visitors" params={queryParams} page={page} totalPages={totalPages} />
      </Card>

      <div className="mt-4 flex flex-wrap gap-2 text-[10.5px] text-fg-subtle">
        <Badge tone="success" dot>High intent 60+</Badge>
        <Badge tone="warning" dot>Cooling 1–59</Badge>
        <Badge tone="neutral" dot>Anonymous</Badge>
        <span>Email capture uses Google One Tap / GSI when configured, then falls back to checkout email.</span>
      </div>
    </div>
  );
}

export default function VisitorsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Suspense fallback={<VisitorsSkeleton />}><VisitorsContent searchParams={searchParams} /></Suspense>;
}
