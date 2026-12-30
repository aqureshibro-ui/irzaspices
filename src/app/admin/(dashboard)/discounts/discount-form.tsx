"use client";

import { useActionState, useState } from "react";
import { saveDiscountAction } from "../../actions";

export type DiscountFormValue = {
  id?: number;
  code?: string;
  description?: string | null;
  type?: "percentage" | "fixed" | "free_shipping";
  value?: number;
  minSubtotal?: number;
  usageLimit?: number | null;
  status?: "active" | "scheduled" | "expired" | "draft";
  startsAt?: Date | null;
  endsAt?: Date | null;
};

function dateInput(value: Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 16);
}

export function DiscountForm({ discount }: { discount?: DiscountFormValue }) {
  const [state, action, pending] = useActionState(saveDiscountAction, null);
  const [type, setType] = useState(discount?.type ?? "percentage");

  return (
    <form action={action} className="space-y-4">
      {discount?.id && <input type="hidden" name="id" value={discount.id} />}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="admin-label">Discount code *</span>
          <input
            name="code"
            required
            defaultValue={discount?.code ?? ""}
            placeholder="WELCOME10"
            className="admin-input font-mono uppercase tracking-wider"
            style={{ textTransform: "uppercase" }}
          />
        </label>
        <label className="block">
          <span className="admin-label">Status</span>
          <select name="status" defaultValue={discount?.status ?? "active"} className="admin-select">
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="expired">Expired</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <label className="block">
          <span className="admin-label">Type</span>
          <select name="type" value={type} onChange={(event) => setType(event.target.value as typeof type)} className="admin-select">
            <option value="percentage">Percentage off</option>
            <option value="fixed">Fixed amount off</option>
            <option value="free_shipping">Free delivery</option>
          </select>
        </label>
        {type !== "free_shipping" ? (
          <label className="block">
            <span className="admin-label">{type === "percentage" ? "Percent off *" : "Amount off (PKR) *"}</span>
            <input
              name="value"
              type="number"
              min={1}
              max={type === "percentage" ? 100 : undefined}
              required
              defaultValue={discount?.value ?? (type === "percentage" ? 10 : 500)}
              className="admin-input"
            />
          </label>
        ) : (
          <input type="hidden" name="value" value={0} />
        )}
        <label className="block">
          <span className="admin-label">Minimum order (PKR)</span>
          <input name="minSubtotal" type="number" min={0} defaultValue={discount?.minSubtotal ?? 0} className="admin-input" />
        </label>
        <label className="block">
          <span className="admin-label">Usage limit</span>
          <input name="usageLimit" type="number" min={1} defaultValue={discount?.usageLimit ?? ""} placeholder="Unlimited" className="admin-input" />
        </label>
        <label className="block">
          <span className="admin-label">Starts</span>
          <input name="startsAt" type="datetime-local" defaultValue={dateInput(discount?.startsAt)} className="admin-input" />
        </label>
        <label className="block">
          <span className="admin-label">Ends</span>
          <input name="endsAt" type="datetime-local" defaultValue={dateInput(discount?.endsAt)} className="admin-input" />
        </label>
        <label className="block sm:col-span-2">
          <span className="admin-label">Internal description</span>
          <input name="description" defaultValue={discount?.description ?? ""} placeholder="First-order welcome offer" className="admin-input" />
        </label>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2.5 text-[12px] text-danger">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-lg bg-brand-soft px-3 py-2.5 text-[12px] font-medium text-brand">
          Discount saved.
        </p>
      )}

      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className="admin-btn admin-btn-primary disabled:opacity-60">
          {pending ? "Saving…" : discount?.id ? "Save discount" : "Create discount"}
        </button>
        <span className="text-[11px] text-fg-subtle">
          Codes are validated at checkout and can be paused at any time.
        </span>
      </div>
    </form>
  );
}
