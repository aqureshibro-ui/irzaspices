"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Eye,
  Home,
  Menu,
  Package,
  Percent,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Home", icon: Home }],
  },
  {
    label: "Operations",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag, badge: "orders" },
      { href: "/admin/products", label: "Products", icon: Package, badge: "lowStock" },
      { href: "/admin/customers", label: "Customers", icon: Users },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/discounts", label: "Discounts", icon: Percent },
      { href: "/admin/visitors", label: "Visitors", icon: Eye },
    ],
  },
  {
    label: "Configuration",
    items: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
] as const;

export type AdminNavCounts = {
  orders?: number;
  lowStock?: number;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ counts }: { counts: AdminNavCounts }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-5 px-3 py-4" aria-label="Admin">
      {GROUPS.map((group) => (
        <div key={group.label}>
          <p className="admin-eyebrow mb-1.5 px-2.5 text-[9px]">{group.label}</p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              const count =
                "badge" in item && item.badge === "orders"
                  ? counts.orders
                  : "badge" in item && item.badge === "lowStock"
                    ? counts.lowStock
                    : undefined;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  className="admin-nav-link"
                  aria-current={active ? "page" : undefined}
                >
                  <item.icon className="h-[16px] w-[16px] shrink-0" strokeWidth={1.8} />
                  <span className="truncate">{item.label}</span>
                  {count ? <span className="admin-nav-badge">{count}</span> : null}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
      <div className="mt-auto px-2.5">
        <div className="rounded-xl border border-border bg-surface-2/60 p-3">
          <p className="admin-eyebrow text-[9px]">Storefront</p>
          <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
            Changes here publish to both EN and UR storefronts.
          </p>
          <a
            href="/en"
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand hover:underline"
          >
            View shop ↗
          </a>
        </div>
      </div>
    </nav>
  );
}

export function AdminNav({ counts }: { counts: AdminNavCounts }) {
  return <NavLinks counts={counts} />;
}

/** Off-canvas navigation for narrow screens. */
export function AdminMobileNav({ counts }: { counts: AdminNavCounts }) {
  return (
    <details className="group relative lg:hidden">
      <summary
        className="admin-topbar-icon cursor-pointer list-none [&::-webkit-details-marker]:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-[18px] w-[18px] group-open:hidden" />
        <X className="hidden h-[18px] w-[18px] group-open:block" />
      </summary>
      <div className="absolute start-0 top-[calc(100%+10px)] z-50 w-[min(19rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-bg-elevated shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-semibold text-fg">Menu</span>
          <span className="admin-eyebrow">IRZA Admin</span>
        </div>
        <div className="max-h-[calc(100vh-8rem)] overflow-y-auto">
          <NavLinks counts={counts} />
        </div>
      </div>
    </details>
  );
}

export function AdminMobileDock() {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: "Home", icon: Home },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  ] as const;
  return (
    <nav
      className="fixed inset-inline-3 bottom-3 z-40 flex items-center justify-around rounded-2xl border border-border bg-bg-elevated/95 p-1.5 shadow-2xl backdrop-blur-xl lg:hidden"
      aria-label="Quick navigation"
    >
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[9px] font-medium",
              active ? "bg-brand-soft text-brand" : "text-fg-subtle"
            )}
          >
            <item.icon className="h-4 w-4" strokeWidth={1.9} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
