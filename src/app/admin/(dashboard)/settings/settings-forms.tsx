"use client";

import { useActionState } from "react";
import {
  addStaffAction,
  changePasswordAction,
  saveSettingsAction,
} from "../../actions";

export type SettingsValue = {
  storeName: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  province: string;
  currency: string;
  shippingFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  announcement: string | null;
};

export function SettingsForm({ settings }: { settings: SettingsValue }) {
  const [state, action, pending] = useActionState(saveSettingsAction, null);

  return (
    <form action={action} className="space-y-5">
      <div>
        <p className="admin-eyebrow">Store details</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="admin-label">Store name</span>
            <input name="storeName" required defaultValue={settings.storeName} className="admin-input" />
          </label>
          <label className="block">
            <span className="admin-label">Support email</span>
            <input name="email" type="email" required defaultValue={settings.email} className="admin-input" />
          </label>
          <label className="block">
            <span className="admin-label">Phone</span>
            <input name="phone" defaultValue={settings.phone} className="admin-input" dir="ltr" />
          </label>
          <label className="block">
            <span className="admin-label">WhatsApp number</span>
            <input name="whatsapp" defaultValue={settings.whatsapp} className="admin-input" dir="ltr" placeholder="923001234567" />
          </label>
          <label className="block">
            <span className="admin-label">Currency</span>
            <input name="currency" defaultValue={settings.currency} className="admin-input" />
          </label>
          <label className="block sm:col-span-2">
            <span className="admin-label">Address</span>
            <input name="address" defaultValue={settings.address} className="admin-input" />
          </label>
          <label className="block">
            <span className="admin-label">City</span>
            <input name="city" defaultValue={settings.city} className="admin-input" />
          </label>
          <label className="block">
            <span className="admin-label">Province</span>
            <input name="province" defaultValue={settings.province} className="admin-input" />
          </label>
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <p className="admin-eyebrow">Delivery & checkout</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="admin-label">Delivery fee (PKR)</span>
            <input name="shippingFee" type="number" min={0} defaultValue={settings.shippingFee} className="admin-input" />
          </label>
          <label className="block">
            <span className="admin-label">Free delivery from (PKR)</span>
            <input name="freeShippingThreshold" type="number" min={0} defaultValue={settings.freeShippingThreshold} className="admin-input" />
          </label>
          <label className="flex items-center gap-2 text-[12px] text-fg-muted sm:col-span-2">
            <input type="checkbox" name="codEnabled" defaultChecked={settings.codEnabled} className="admin-checkbox" />
            Cash on delivery is available at checkout
          </label>
          <label className="block sm:col-span-2">
            <span className="admin-label">Announcement bar</span>
            <input name="announcement" defaultValue={settings.announcement ?? ""} placeholder="Free delivery on orders over Rs. 3,000" className="admin-input" />
            <span className="admin-help">Shown on the storefront when a message is set.</span>
          </label>
        </div>
      </div>

      {state?.error && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2.5 text-[12px] text-danger">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-brand-soft px-3 py-2.5 text-[12px] font-medium text-brand">Store settings saved.</p>}

      <button type="submit" disabled={pending} className="admin-btn admin-btn-primary disabled:opacity-60">
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className="admin-label">Current password</span>
        <input name="currentPassword" type="password" required autoComplete="current-password" className="admin-input" />
      </label>
      <label className="block">
        <span className="admin-label">New password</span>
        <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className="admin-input" />
        <span className="admin-help">At least 8 characters. Existing sessions stay signed in.</span>
      </label>
      {state?.error && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-[12px] text-danger">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-brand-soft px-3 py-2 text-[12px] font-medium text-brand">Password updated.</p>}
      <button type="submit" disabled={pending} className="admin-btn admin-btn-ghost disabled:opacity-60">
        {pending ? "Updating…" : "Update password"}
      </button>
    </form>
  );
}

export function StaffForm() {
  const [state, action, pending] = useActionState(addStaffAction, null);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="admin-label">Name</span>
          <input name="name" required className="admin-input" placeholder="Sana Khan" />
        </label>
        <label className="block">
          <span className="admin-label">Email</span>
          <input name="email" type="email" required className="admin-input" placeholder="sana@irza.pk" />
        </label>
        <label className="block">
          <span className="admin-label">Temporary password</span>
          <input name="password" type="password" required minLength={8} className="admin-input" />
        </label>
        <label className="block">
          <span className="admin-label">Role</span>
          <select name="role" defaultValue="staff" className="admin-select">
            <option value="staff">Staff</option>
            <option value="owner">Owner</option>
          </select>
        </label>
      </div>
      {state?.error && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-[12px] text-danger">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-brand-soft px-3 py-2 text-[12px] font-medium text-brand">Team member added. Share the password securely.</p>}
      <button type="submit" disabled={pending} className="admin-btn admin-btn-primary admin-btn-sm disabled:opacity-60">
        {pending ? "Adding…" : "Add team member"}
      </button>
    </form>
  );
}
