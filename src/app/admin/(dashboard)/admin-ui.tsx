import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function relativeTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
}

export function percent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

/* ------------------------------------------------------------------ */
/* Layout primitives                                                   */
/* ------------------------------------------------------------------ */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="admin-eyebrow">{eyebrow}</p>}
        <h1 className="admin-page-title">{title}</h1>
        {description && (
          <div className="admin-page-description">{description}</div>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={cn("admin-card", padded && "p-5 sm:p-6", className)}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6",
        className
      )}
    >
      <div>
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-fg-subtle">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  delta,
  hint,
  icon,
  accent = "brand",
}: {
  label: string;
  value: string;
  delta?: number | null;
  hint?: string;
  icon?: ReactNode;
  accent?: "brand" | "gold" | "danger" | "neutral";
}) {
  const accentClass = {
    brand: "text-brand",
    gold: "text-gold-strong",
    danger: "text-danger",
    neutral: "text-fg-subtle",
  }[accent];

  return (
    <div className="admin-card admin-kpi p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="admin-eyebrow">{label}</p>
        {icon && <span className={cn("mt-px shrink-0", accentClass)}>{icon}</span>}
      </div>
      <p className="mt-2.5 font-[family-name:var(--font-inter)] text-[26px] leading-none font-semibold tracking-[-0.02em] text-fg tabular-nums">
        {value}
      </p>
      <div className="mt-3 flex items-center gap-2 text-xs">
        {delta != null && Number.isFinite(delta) && (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-semibold tabular-nums",
              delta >= 0 ? "text-brand" : "text-danger"
            )}
          >
            <span aria-hidden>{delta >= 0 ? "↑" : "↓"}</span>
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {hint && <span className="text-fg-subtle">{hint}</span>}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && (
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-bg text-fg-subtle">
          {icon}
        </span>
      )}
      <p className="text-sm font-semibold text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-fg-subtle">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

export type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "gold";

const TONES: Record<Tone, string> = {
  neutral: "border-border bg-surface-2 text-fg-muted",
  success: "border-brand/30 bg-brand-soft text-brand",
  warning: "border-gold/30 bg-gold-soft text-gold-strong",
  danger: "border-danger/30 bg-danger/10 text-danger",
  info: "border-sky-400/25 bg-sky-400/10 text-sky-500 dark:text-sky-300",
  gold: "border-gold/40 bg-gold-soft text-gold-strong",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        TONES[tone],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const ORDER_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "info" },
  packed: { label: "Packed", tone: "info" },
  shipped: { label: "Shipped", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export function OrderStatusBadge({ status }: { status: string }) {
  const entry = ORDER_STATUS[status] ?? { label: status, tone: "neutral" as Tone };
  return (
    <Badge tone={entry.tone} dot>
      {entry.label}
    </Badge>
  );
}

const PAYMENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Payment pending", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  partially_refunded: { label: "Partially refunded", tone: "info" },
  refunded: { label: "Refunded", tone: "danger" },
};

export function PaymentBadge({ status }: { status: string }) {
  const entry = PAYMENT_STATUS[status] ?? { label: status, tone: "neutral" as Tone };
  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}

const FULFILLMENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  unfulfilled: { label: "Unfulfilled", tone: "warning" },
  partial: { label: "Partially fulfilled", tone: "info" },
  fulfilled: { label: "Fulfilled", tone: "success" },
  restocked: { label: "Restocked", tone: "neutral" },
};

export function FulfillmentBadge({ status }: { status: string }) {
  const entry = FULFILLMENT_STATUS[status] ?? { label: status, tone: "neutral" as Tone };
  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}

export function ProductStatusBadge({ status }: { status: string }) {
  const tone: Tone = status === "active" ? "success" : status === "draft" ? "warning" : "neutral";
  return (
    <Badge tone={tone} dot>
      {status}
    </Badge>
  );
}

export type CustomerSegmentKey = "vip" | "at-risk" | "returning" | "new" | "lead";

export function customerSegment({
  ordersCount,
  totalSpent,
  lastOrderAt,
}: {
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: Date | null;
}): CustomerSegmentKey {
  if (ordersCount === 0) return "lead";
  if (totalSpent >= 20_000 || ordersCount >= 4) return "vip";
  const daysSince = lastOrderAt ? (Date.now() - lastOrderAt.getTime()) / 86_400_000 : Infinity;
  if (daysSince > 45) return "at-risk";
  if (ordersCount >= 2) return "returning";
  return "new";
}

const CUSTOMER_SEGMENTS: Record<CustomerSegmentKey, { label: string; tone: Tone }> = {
  vip: { label: "VIP", tone: "gold" },
  "at-risk": { label: "At risk", tone: "danger" },
  returning: { label: "Returning", tone: "success" },
  new: { label: "New", tone: "info" },
  lead: { label: "Lead", tone: "neutral" },
};

export function CustomerSegmentBadge({
  ordersCount,
  totalSpent,
  lastOrderAt,
}: {
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: Date | null;
}) {
  const key = customerSegment({ ordersCount, totalSpent, lastOrderAt });
  const entry = CUSTOMER_SEGMENTS[key];
  return (
    <Badge tone={entry.tone} dot>
      {entry.label}
    </Badge>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */

const AVATAR_COLORS = [
  "bg-[#2f5c4a] text-[#e8f3ec]",
  "bg-[#6b4c2a] text-[#f8ead4]",
  "bg-[#5a3f5e] text-[#f3e8f5]",
  "bg-[#3b4f6b] text-[#e8eef7]",
  "bg-[#72413b] text-[#f8e8e5]",
  "bg-[#4b5c2e] text-[#eef3e2]",
];

export function Avatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  const color = AVATAR_COLORS[(name.charCodeAt(0) + name.length) % AVATAR_COLORS.length];
  const sizeClass = {
    sm: "h-7 w-7 text-[10px]",
    md: "h-9 w-9 text-xs",
    lg: "h-14 w-14 text-lg",
  }[size];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide",
        sizeClass,
        color
      )}
      aria-hidden
    >
      {initials || "?"}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation helpers                                                  */
/* ------------------------------------------------------------------ */

export function buildAdminHref(
  basePath: string,
  params: Record<string, string | undefined>,
  overrides: Record<string, string | undefined> = {}
): string {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value != null && value !== "" && value !== "all") query.set(key, value);
  }
  const search = query.toString();
  return search ? `${basePath}?${search}` : basePath;
}

export function AdminTabs({
  items,
  active,
  basePath,
  params,
  paramKey = "tab",
}: {
  items: Array<{ key: string; label: string; count?: number }>;
  active: string;
  basePath: string;
  params: Record<string, string | undefined>;
  paramKey?: string;
}) {
  return (
    <div className="admin-tabs" role="tablist" aria-label="Views">
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            href={buildAdminHref(basePath, params, { [paramKey]: item.key, page: undefined })}
            role="tab"
            aria-selected={isActive}
            className={cn("admin-tab", isActive && "admin-tab-active")}
          >
            {item.label}
            {item.count != null && (
              <span className={cn("admin-tab-count", isActive && "admin-tab-count-active")}>
                {item.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function AdminSearch({
  action,
  query,
  placeholder = "Search…",
  params,
}: {
  action: string;
  query?: string;
  placeholder?: string;
  params?: Record<string, string | undefined>;
}) {
  return (
    <form action={action} method="GET" className="admin-search">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4 shrink-0">
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
        <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {Object.entries(params ?? {}).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null
      )}
      <input
        type="search"
        name="q"
        defaultValue={query ?? ""}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle"
      />
      {query && (
        <Link
          href={buildAdminHref(action, params ?? {}, { q: undefined })}
          className="text-[11px] font-medium text-fg-subtle hover:text-fg"
        >
          Clear
        </Link>
      )}
      <kbd className="hidden rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-fg-subtle sm:block">
        ↵
      </kbd>
    </form>
  );
}

export function Pagination({
  basePath,
  params,
  page,
  totalPages,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  return (
    <nav className="flex items-center justify-between gap-3 border-t border-border px-5 py-3" aria-label="Pagination">
      <p className="text-xs text-fg-subtle">
        Page <span className="font-medium text-fg">{page}</span> of {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <Link
          href={buildAdminHref(basePath, params, { page: String(Math.max(1, page - 1)) })}
          aria-disabled={page <= 1}
          className={cn("admin-page-btn", page <= 1 && "pointer-events-none opacity-40")}
        >
          ←
        </Link>
        {list.map((p, i) => (
          <span key={p} className="flex items-center gap-1">
            {i > 0 && p - list[i - 1]! > 1 && <span className="px-1 text-xs text-fg-subtle">…</span>}
            <Link
              href={buildAdminHref(basePath, params, { page: String(p) })}
              aria-current={p === page ? "page" : undefined}
              className={cn("admin-page-btn", p === page && "admin-page-btn-active")}
            >
              {p}
            </Link>
          </span>
        ))}
        <Link
          href={buildAdminHref(basePath, params, { page: String(Math.min(totalPages, page + 1)) })}
          aria-disabled={page >= totalPages}
          className={cn("admin-page-btn", page >= totalPages && "pointer-events-none opacity-40")}
        >
          →
        </Link>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Charts                                                              */
/* ------------------------------------------------------------------ */

export function SalesChart({
  data,
  height = 230,
  valuePrefix = "Rs. ",
}: {
  data: Array<{ label: string; value: number }>;
  height?: number;
  valuePrefix?: string;
}) {
  const width = 760;
  const pad = { top: 18, right: 14, bottom: 30, left: 10 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = data.length > 1 ? innerW / (data.length - 1) : innerW;
  const points = data.map((d, i) => {
    const x = pad.left + i * step;
    const y = pad.top + innerH - (d.value / max) * innerH;
    return { x, y, ...d };
  });
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${points.at(-1)?.x ?? pad.left},${pad.top + innerH} L${points[0]?.x ?? pad.left},${pad.top + innerH} Z`;
  const labelEvery = Math.max(1, Math.ceil(data.length / 6));

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Sales over time"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <linearGradient id="admin-sales-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((ratio) => (
          <line
            key={ratio}
            x1={pad.left}
            x2={width - pad.right}
            y1={pad.top + innerH * ratio}
            y2={pad.top + innerH * ratio}
            stroke="var(--border)"
            strokeDasharray="3 5"
          />
        ))}
        <path d={area} fill="url(#admin-sales-fill)" />
        <path d={line} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={`${p.label}-${i}`}>
            {i === points.length - 1 && <circle cx={p.x} cy={p.y} r="4" fill="var(--brand)" stroke="var(--bg-elevated)" strokeWidth="2" />}
            <circle cx={p.x} cy={p.y} r="10" fill="transparent">
              <title>{`${p.label}: ${valuePrefix}${p.value.toLocaleString("en-PK")}`}</title>
            </circle>
            {i % labelEvery === 0 && (
              <text x={p.x} y={height - 8} textAnchor="middle" fontSize="9.5" fill="var(--fg-subtle)">
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BarList({
  items,
  valueFormatter,
  emptyLabel = "No data yet.",
}: {
  items: Array<{ label: string; value: number; hint?: string; href?: string }>;
  valueFormatter?: (value: number) => string;
  emptyLabel?: string;
}) {
  if (items.length === 0) {
    return <p className="px-5 py-8 text-center text-xs text-fg-subtle">{emptyLabel}</p>;
  }
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="divide-y divide-border">
      {items.map((item) => {
        const body = (
          <div className="px-5 py-3">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="truncate font-medium text-fg">{item.label}</span>
              <span className="shrink-0 text-xs font-semibold text-fg-muted tabular-nums">
                {valueFormatter ? valueFormatter(item.value) : item.value.toLocaleString("en-PK")}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${Math.max(3, (item.value / max) * 100)}%` }}
              />
            </div>
            {item.hint && <p className="mt-1.5 text-[11px] text-fg-subtle">{item.hint}</p>}
          </div>
        );
        return (
          <li key={item.label}>
            {item.href ? (
              <Link href={item.href} className="block transition-colors hover:bg-surface-2">
                {body}
              </Link>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function MiniBars({
  data,
  formatValue,
}: {
  data: Array<{ label: string; value: number }>;
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-32 items-end gap-1.5 px-5">
      {data.map((d) => (
        <div key={d.label} className="group flex min-w-0 flex-1 flex-col items-center gap-2">
          <div className="relative flex h-full w-full items-end">
            <div
              className="w-full rounded-t bg-brand/70 transition-colors group-hover:bg-brand"
              style={{ height: `${Math.max(3, (d.value / max) * 100)}%` }}
              title={`${d.label}: ${formatValue ? formatValue(d.value) : d.value}`}
            />
          </div>
          <span className="w-full truncate text-center text-[9px] text-fg-subtle">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

export function Timeline({
  items,
}: {
  items: Array<{ title: string; detail?: string; at: Date | string; tone?: Tone }>;
}) {
  if (items.length === 0) {
    return <p className="px-5 py-8 text-center text-xs text-fg-subtle">No activity recorded yet.</p>;
  }
  return (
    <ol className="relative space-y-4 px-5 py-5">
      <span className="absolute start-[27px] top-7 bottom-7 w-px bg-border" aria-hidden />
      {items.map((item, i) => (
        <li key={`${item.title}-${i}`} className="relative flex gap-3">
          <span
            className={cn(
              "z-10 mt-1 flex h-3 w-3 shrink-0 rounded-full border-2 border-surface",
              item.tone === "success"
                ? "bg-brand"
                : item.tone === "danger"
                  ? "bg-danger"
                  : item.tone === "warning"
                    ? "bg-gold"
                    : "bg-fg-subtle"
            )}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[13px] font-medium text-fg">{item.title}</p>
              <time className="text-[10px] text-fg-subtle" dateTime={new Date(item.at).toISOString()}>
                {relativeTime(item.at)}
              </time>
            </div>
            {item.detail && <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{item.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
