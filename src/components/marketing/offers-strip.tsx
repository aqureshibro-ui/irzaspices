import { Gift, Package, Percent, Sparkles, Truck, Zap } from "lucide-react";
import { connection } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { offers, type Offer } from "@/lib/db/schema";
import { isOfferLive } from "@/lib/offers";
import { formatPrice } from "@/lib/utils";

const ICONS = {
  bundle: Package,
  flash_sale: Zap,
  free_shipping: Truck,
  percentage: Percent,
  fixed: Percent,
  bogo: Sparkles,
  gift: Gift,
  first_order: Sparkles,
  referral: Gift,
} as const;

const ACCENTS: Record<string, { ring: string; chip: string; icon: string }> = {
  gold: {
    ring: "hover:border-gold/50",
    chip: "bg-gold-soft text-gold-strong",
    icon: "text-gold",
  },
  brand: {
    ring: "hover:border-brand/50",
    chip: "bg-brand-soft text-brand",
    icon: "text-brand",
  },
  chili: {
    ring: "hover:border-danger/50",
    chip: "bg-danger/10 text-danger",
    icon: "text-danger",
  },
};

function headline(offer: Offer): string {
  switch (offer.type) {
    case "percentage":
    case "flash_sale":
    case "first_order":
    case "referral":
      return `${offer.value}% off`;
    case "fixed":
      return `${formatPrice(offer.value)} off`;
    case "free_shipping":
      return "Free delivery";
    case "bundle":
      return offer.bundlePrice ? `Pack ${formatPrice(offer.bundlePrice)}` : "Bundle & save";
    case "bogo":
      return "Buy 1 get 1";
    case "gift":
      return "Free gift";
    default:
      return offer.title;
  }
}

function endsLabel(date: Date | null, now: Date): string | null {
  if (!date) return null;
  const days = Math.ceil((date.getTime() - now.getTime()) / 86_400_000);
  if (days < 0) return null;
  if (days === 0) return "Ends today";
  if (days === 1) return "Ends tomorrow";
  return `Ends in ${days} days`;
}

/**
 * Storefront offer rail. Server-rendered so it costs no client JS;
 * only live, featured offers are shown.
 */
export async function OffersStrip({ locale }: { locale: string }) {
  // Live offers with time windows: request-time render so time math never
  // blocks static prerendering of the shop page (Next 16 Cache Components).
  await connection();
  const now = new Date();
  let rows: Offer[] = [];
  try {
    rows = await db
      .select()
      .from(offers)
      .where(and(eq(offers.status, "active"), eq(offers.featured, true)))
      .orderBy(desc(offers.createdAt))
      .limit(8);
  } catch {
    // A brand-new store may not have the offers table yet — never break the shop.
    return null;
  }

  const live = rows.filter((offer) => isOfferLive(offer, now)).slice(0, 4);
  if (live.length === 0) return null;

  const urdu = locale === "ur";

  return (
    <section aria-label={urdu ? "موجودہ آفرز" : "Current offers"} className="mb-10">
      <div className="mb-3 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        <p className="font-riot-mono text-[10px] font-semibold tracking-[0.24em] text-fg-muted uppercase">
          {urdu ? "موجودہ آفرز" : "Live offers"}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {live.map((offer) => {
          const Icon = ICONS[offer.type as keyof typeof ICONS] ?? Percent;
          const accent = ACCENTS[offer.accent] ?? ACCENTS.gold!;
          const ends = endsLabel(offer.endsAt, now);
          return (
            <div
              key={offer.id}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-surface p-4 transition-colors ${accent.ring}`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent.chip}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-riot-mono text-[9px] font-semibold tracking-[0.18em] text-fg-subtle uppercase">
                  {offer.type.replaceAll("_", " ")}
                </span>
              </div>
              <p className="mt-3 font-riot-display text-[1.35rem] leading-none text-fg">
                {headline(offer)}
              </p>
              <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-fg-muted">
                {offer.bannerText ?? offer.description ?? offer.title}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {offer.code ? (
                  <span className="rounded-md border border-dashed border-border px-2 py-0.5 font-riot-mono text-[10px] font-semibold tracking-[0.12em] text-fg">
                    {offer.code}
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-brand">
                    {urdu ? "خودکار لاگو" : "Applied automatically"}
                  </span>
                )}
                {offer.minSubtotal > 0 && (
                  <span className="text-[10px] text-fg-subtle">
                    {urdu ? "کم از کم" : "Min."} {formatPrice(offer.minSubtotal)}
                  </span>
                )}
                {ends && <span className="text-[10px] font-medium text-danger">{ends}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[10.5px] text-fg-subtle">
        {urdu ? "کوڈ چیک آؤٹ پر درج کریں۔" : "Enter the code at checkout to redeem. One offer per order."}
      </p>
    </section>
  );
}
