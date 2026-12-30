const STYLES: Record<string, string> = {
  pending: "bg-gold-soft text-gold-strong border-gold/40",
  confirmed: "bg-brand-soft text-brand border-brand/40",
  packed: "bg-brand-soft text-brand border-brand/40",
  shipped: "bg-brand-soft text-brand border-brand/40",
  delivered: "bg-brand text-brand-fg border-brand",
  cancelled: "bg-danger/10 text-danger border-danger/40",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded border px-2 py-0.5 text-[10.5px] font-medium capitalize ${
        STYLES[status] ?? "bg-surface-2 text-fg-muted border-border"
      }`}
    >
      {status}
    </span>
  );
}
