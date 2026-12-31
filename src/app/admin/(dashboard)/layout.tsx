import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, sql } from "drizzle-orm";
import {
  Bell,
  ChevronDown,
  HelpCircle,
  LogOut,
  Package,
  Search,
  Settings,
  ShoppingBag,
} from "lucide-react";
import { getSession, destroySession } from "@/lib/admin/auth";
import { db } from "@/lib/db";
import { orders, products } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { AdminMobileDock, AdminMobileNav, AdminNav } from "./admin-nav";
import { Avatar, relativeTime } from "./admin-ui";
import { AdminThemeToggle } from "./theme-toggle";

type HeaderData = {
  pendingOrders: number;
  lowStock: number;
  notifications: Array<{
    href: string;
    title: string;
    detail: string;
    at: Date;
    kind: "order" | "stock";
  }>;
};

async function getHeaderData(): Promise<HeaderData> {
  const [pendingRows, lowStockRows, latest] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)` })
      .from(orders)
      .where(sql`${orders.status} = 'pending' AND ${orders.archived} = 0`),
    db
      .select({ n: sql<number>`count(*)` })
      .from(products)
      .where(sql`${products.stock} <= 15 AND ${products.status} = 'active'`),
    db
      .select({
        code: orders.code,
        name: orders.customerName,
        total: orders.total,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(sql`${orders.status} = 'pending' AND ${orders.archived} = 0`)
      .orderBy(desc(orders.createdAt))
      .limit(3),
  ]);

  const lowStock = Number(lowStockRows[0]?.n ?? 0);
  const pendingOrders = Number(pendingRows[0]?.n ?? 0);

  return {
    pendingOrders,
    lowStock,
    notifications: [
      ...latest.map((o) => ({
        href: `/admin/orders/${o.code}`,
        title: `New order ${o.code}`,
        detail: `${o.name} · ${formatPrice(o.total)}`,
        at: o.createdAt,
        kind: "order" as const,
      })),
      ...(lowStock > 0
        ? [
            {
              href: "/admin/products?tab=low",
              title: `${lowStock} low-stock ${lowStock === 1 ? "product" : "products"}`,
              detail: "At or below 15 units — restock soon.",
              at: new Date(),
              kind: "stock" as const,
            },
          ]
        : []),
    ],
  };
}

function SignOutForm({ className }: { className?: string }) {
  return (
    <form
      action={async () => {
        "use server";
        await destroySession();
        redirect("/admin/login");
      }}
      className={className}
    >
      <button
        type="submit"
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-[12.5px] font-medium text-fg-muted transition-colors hover:bg-surface-2 hover:text-danger"
      >
        <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
        Sign out
      </button>
    </form>
  );
}

/** Admin chrome: Shopify-style sidebar + sticky glass topbar. */
function AdminShell({
  admin,
  header,
  children,
}: {
  admin: { name: string; email: string; role: string };
  header: HeaderData;
  children: ReactNode;
}) {
  const notificationCount = header.pendingOrders + (header.lowStock > 0 ? 1 : 0);

  return (
    <div className="admin-shell flex min-h-screen">
      <aside className="admin-sidebar sticky top-0 hidden h-screen w-[244px] shrink-0 flex-col border-e border-border lg:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-4 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-fg text-[13px] font-semibold text-bg">
            I
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] leading-none font-semibold tracking-[-0.01em] text-fg">
              IRZA
            </span>
            <span className="mt-1 block text-[10.5px] leading-none text-fg-subtle">
              Spice operations
            </span>
          </span>
        </Link>
        <AdminNav counts={{ orders: header.pendingOrders, lowStock: header.lowStock }} />
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
            <Avatar name={admin.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-fg">{admin.name}</p>
              <p className="truncate text-[10px] text-fg-subtle">{admin.email}</p>
            </div>
            <span className="admin-chip px-1.5 py-0.5 text-[9px] capitalize">{admin.role}</span>
          </div>
          <SignOutForm className="mt-1" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="admin-topbar sticky top-0 z-30">
          <div className="flex h-[58px] items-center gap-2 px-3 sm:px-5 lg:px-7">
            <AdminMobileNav
              counts={{ orders: header.pendingOrders, lowStock: header.lowStock }}
            />

            <Link
              href="/admin"
              className="flex items-center gap-2 lg:hidden"
              aria-label="IRZA Admin home"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded bg-fg text-[11px] font-semibold text-bg">
                I
              </span>
              <span className="text-[14px] leading-none font-semibold tracking-[-0.01em] text-fg">
                IRZA
              </span>
            </Link>

            <form action="/admin/search" method="GET" className="admin-topbar-search hidden sm:flex">
              <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <input
                type="search"
                name="q"
                placeholder="Search orders, products, customers…"
                aria-label="Search admin"
                className="min-w-0 flex-1 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-fg-subtle"
              />
              <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-fg-subtle">
                /
              </kbd>
            </form>

            <div className="ms-auto flex items-center gap-1">
              <Link href="/admin/search" className="admin-topbar-icon sm:hidden" aria-label="Search">
                <Search className="h-[17px] w-[17px]" strokeWidth={1.8} />
              </Link>

              <AdminThemeToggle />

              <details className="group relative">
                <summary
                  className="admin-topbar-icon relative cursor-pointer list-none [&::-webkit-details-marker]:hidden"
                  aria-label="Notifications"
                >
                  <Bell className="h-[17px] w-[17px]" strokeWidth={1.8} />
                  {notificationCount > 0 && (
                    <span className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 font-mono text-[8.5px] font-bold text-[#1b1409]">
                      {notificationCount}
                    </span>
                  )}
                </summary>
                <div className="absolute end-0 top-[calc(100%+10px)] z-50 w-[min(21rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-border bg-bg-elevated shadow-2xl">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <p className="text-[13px] font-semibold text-fg">Notifications</p>
                    <span className="admin-eyebrow">{notificationCount} new</span>
                  </div>
                  <div className="divide-y divide-border">
                    {header.notifications.length === 0 && (
                      <p className="px-4 py-8 text-center text-xs text-fg-subtle">
                        You&apos;re all caught up.
                      </p>
                    )}
                    {header.notifications.map((n) => (
                      <Link
                        key={`${n.href}-${n.title}`}
                        href={n.href}
                        className="flex gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-fg-muted">
                          {n.kind === "order" ? (
                            <ShoppingBag className="h-3.5 w-3.5" />
                          ) : (
                            <Package className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-medium text-fg">{n.title}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-fg-subtle">
                            {n.detail}
                          </span>
                        </span>
                        <span className="shrink-0 text-[9.5px] text-fg-subtle">
                          {n.kind === "stock" ? "now" : relativeTime(n.at)}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href="/admin/orders?tab=open"
                    className="block border-t border-border px-4 py-2.5 text-center text-[11px] font-semibold text-brand hover:bg-surface-2"
                  >
                    View open orders
                  </Link>
                </div>
              </details>

              <details className="group relative hidden sm:block">
                <summary
                  className="admin-topbar-icon cursor-pointer list-none [&::-webkit-details-marker]:hidden"
                  aria-label="Help"
                >
                  <HelpCircle className="h-[17px] w-[17px]" strokeWidth={1.8} />
                </summary>
                <div className="absolute end-0 top-[calc(100%+10px)] z-50 w-64 rounded-xl border border-border bg-bg-elevated p-3 shadow-2xl">
                  <p className="px-1.5 text-[13px] font-semibold text-fg">Quick help</p>
                  <div className="mt-2 space-y-0.5 text-[12px]">
                    <Link href="/admin/settings" className="block rounded-md px-2 py-1.5 text-fg-muted hover:bg-surface-2 hover:text-fg">
                      Store settings &amp; delivery
                    </Link>
                    <Link href="/admin/orders?tab=unfulfilled" className="block rounded-md px-2 py-1.5 text-fg-muted hover:bg-surface-2 hover:text-fg">
                      Orders waiting to be packed
                    </Link>
                    {WHATSAPP_NUMBER ? (
                      <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-md px-2 py-1.5 text-fg-muted hover:bg-surface-2 hover:text-fg"
                      >
                        WhatsApp support ↗
                      </a>
                    ) : null}
                  </div>
                </div>
              </details>

              <span className="mx-1 hidden h-5 w-px bg-border sm:block" />

              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg p-1 transition-colors hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
                  <Avatar name={admin.name} size="sm" />
                  <span className="hidden max-w-[9rem] truncate text-[12px] font-medium text-fg xl:block">
                    {admin.name}
                  </span>
                  <ChevronDown className="hidden h-3 w-3 text-fg-subtle xl:block" />
                </summary>
                <div className="absolute end-0 top-[calc(100%+10px)] z-50 w-60 overflow-hidden rounded-xl border border-border bg-bg-elevated p-1.5 shadow-2xl">
                  <div className="border-b border-border px-2.5 py-2.5">
                    <p className="truncate text-[12.5px] font-semibold text-fg">{admin.name}</p>
                    <p className="truncate text-[10.5px] text-fg-subtle">{admin.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/admin/settings"
                      className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[12px] text-fg-muted hover:bg-surface-2 hover:text-fg"
                    >
                      <Settings className="h-3.5 w-3.5" /> Settings
                    </Link>
                    <a
                      href="/en"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[12px] text-fg-muted hover:bg-surface-2 hover:text-fg"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> View storefront ↗
                    </a>
                  </div>
                  <div className="border-t border-border pt-1">
                    <SignOutForm />
                  </div>
                </div>
              </details>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-7 lg:pb-10">
          {children}
        </main>
      </div>

      <AdminMobileDock />
    </div>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const admin = await getSession();
  if (!admin) redirect("/admin/login");
  const header = await getHeaderData();
  return (
    <AdminShell admin={admin} header={header}>
      {children}
    </AdminShell>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="admin-shell flex min-h-screen animate-pulse">
          <div className="hidden w-[244px] border-e border-border bg-bg-elevated lg:block" />
          <div className="flex-1 p-8">
            <div className="h-10 w-56 rounded-lg bg-surface-2" />
            <div className="mt-3 h-4 w-80 rounded bg-surface-2" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 rounded-xl bg-surface-2" />
              ))}
            </div>
            <div className="mt-6 h-72 rounded-xl bg-surface-2" />
          </div>
        </div>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
