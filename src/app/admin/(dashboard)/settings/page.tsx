import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { asc, eq, sql } from "drizzle-orm";
import { BadgeCheck, ExternalLink, KeyRound, ShieldCheck, Store, Truck, Users } from "lucide-react";
import { db } from "@/lib/db";
import { admins, storeSettings } from "@/lib/db/schema";
import { getSession } from "@/lib/admin/auth";
import { formatPrice } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { removeStaffAction } from "../../actions";
import { Avatar, Badge, Card, CardHeader, PageHeader, formatDate } from "../admin-ui";
import { PasswordForm, SettingsForm, StaffForm } from "./settings-forms";

export const metadata: Metadata = { title: "Settings" };

function SettingsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-56 rounded-lg bg-surface-2" />
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="h-[38rem] rounded-xl bg-surface-2" />
        <div className="h-96 rounded-xl bg-surface-2" />
      </div>
    </div>
  );
}

async function SettingsContent() {
  await connection();
  const [session, settingsRows, staff, staffCount] = await Promise.all([
    getSession(),
    db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1),
    db
      .select({ id: admins.id, name: admins.name, email: admins.email, role: admins.role, createdAt: admins.createdAt })
      .from(admins)
      .orderBy(asc(admins.id)),
    db.select({ n: sql<number>`count(*)` }).from(admins),
  ]);

  const stored = settingsRows[0];
  const settings = {
    storeName: stored?.storeName ?? "IRZA Spices",
    email: stored?.email ?? "hello@irza.pk",
    phone: stored?.phone ?? "",
    whatsapp: stored?.whatsapp ?? WHATSAPP_NUMBER,
    address: stored?.address ?? "",
    city: stored?.city ?? "Karachi",
    province: stored?.province ?? "Sindh",
    currency: stored?.currency ?? "PKR",
    shippingFee: stored?.shippingFee ?? 250,
    freeShippingThreshold: stored?.freeShippingThreshold ?? 3000,
    codEnabled: stored?.codEnabled ?? true,
    announcement: stored?.announcement ?? null,
  };
  const isOwner = session?.role === "owner";

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Store identity, delivery rules, team access and security."
        actions={
          <>
            <a href="/en" target="_blank" rel="noreferrer" className="admin-btn admin-btn-ghost">
              <ExternalLink className="h-3.5 w-3.5" /> View storefront
            </a>
            <Link href="/admin/orders" className="admin-btn admin-btn-primary">
              <Truck className="h-3.5 w-3.5" /> Delivery queue
            </Link>
          </>
        }
      />

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Store settings"
              description="These values are used on the storefront and at checkout."
              className="-mx-5 -mt-5 mb-5 sm:-mx-6 sm:-mt-6"
              action={<span className="admin-chip"><Store className="h-3 w-3" /> Live</span>}
            />
            <SettingsForm settings={settings} />
          </Card>

          <Card padded={false}>
            <CardHeader
              title="Team"
              description={`${Number(staffCount[0]?.n ?? 0)} account${Number(staffCount[0]?.n ?? 0) === 1 ? "" : "s"} with admin access`}
              action={<Badge tone="info" dot>Owner controls</Badge>}
            />
            <div className="divide-y divide-border">
              {staff.map((member) => (
                <div key={member.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <Avatar name={member.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-fg">
                      {member.name}
                      {member.id === session?.id && <span className="ms-2 text-[10px] font-normal text-fg-subtle">you</span>}
                    </p>
                    <p className="truncate text-[11px] text-fg-subtle">{member.email}</p>
                  </div>
                  <Badge tone={member.role === "owner" ? "gold" : "neutral"}>{member.role}</Badge>
                  <span className="text-[10.5px] text-fg-subtle">joined {formatDate(member.createdAt)}</span>
                  {isOwner && member.id !== session?.id && (
                    <form action={removeStaffAction}>
                      <input type="hidden" name="id" value={member.id} />
                      <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm text-danger">Remove</button>
                    </form>
                  )}
                </div>
              ))}
            </div>
            <div className="border-t border-border bg-surface-2/30 p-5">
              <p className="admin-eyebrow mb-3">Add team member</p>
              {isOwner ? (
                <StaffForm />
              ) : (
                <p className="text-[12px] text-fg-subtle">Only the store owner can invite team members.</p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Storefront preview" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" action={<BadgeCheck className="h-4 w-4 text-brand" />} />
            <div className="rounded-xl border border-border bg-surface-2/40 p-4">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-gold-strong uppercase">Announcement</p>
              <p className="mt-1 text-[12.5px] font-medium text-fg">{settings.announcement || "No announcement set"}</p>
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-[16px] font-semibold tracking-[-0.01em] text-fg">{settings.storeName}</p>
                <p className="mt-1 text-[11px] text-fg-subtle">{settings.city}, {settings.province}</p>
              </div>
              <dl className="mt-4 space-y-1.5 text-[11.5px]">
                <div className="flex justify-between"><dt className="text-fg-subtle">Delivery</dt><dd className="font-medium">{settings.shippingFee === 0 ? "Free" : formatPrice(settings.shippingFee)}</dd></div>
                <div className="flex justify-between"><dt className="text-fg-subtle">Free over</dt><dd className="font-medium">{formatPrice(settings.freeShippingThreshold)}</dd></div>
                <div className="flex justify-between"><dt className="text-fg-subtle">Cash on delivery</dt><dd className="font-medium">{settings.codEnabled ? "Enabled" : "Disabled"}</dd></div>
              </dl>
            </div>
            <p className="mt-3 text-[10.5px] text-fg-subtle">
              The checkout uses these shipping rules. Existing orders keep the fee charged at purchase.
            </p>
          </Card>

          <Card>
            <CardHeader title="Security" description="Password for your admin account." className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" action={<KeyRound className="h-4 w-4 text-gold-strong" />} />
            <PasswordForm />
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-brand-soft p-3 text-[11px] leading-relaxed text-brand">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              Sessions are httpOnly and expire after 7 days. Use a unique password, not the seed default, in production.
            </div>
          </Card>

          <Card>
            <CardHeader title="Access notes" className="-mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6" action={<Users className="h-4 w-4 text-fg-muted" />} />
            <ul className="space-y-2.5 text-[11.5px] leading-relaxed text-fg-muted">
              <li><strong className="text-fg">Owners</strong> can invite and remove staff, change store settings and manage everything.</li>
              <li><strong className="text-fg">Staff</strong> can process orders, edit products and view customer data.</li>
              <li>Every admin page and server action re-checks the session.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
