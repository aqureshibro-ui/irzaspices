import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BUNDLES, BUNDLES_HEADING } from "@/lib/content/story";
import { pick } from "@/lib/content/landing";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/dictionaries";

const FREE_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 3000
);

const COPY = {
  script: { en: "Build the shelf", ur: "الماری بنائیں" },
  featured: { en: "Most ordered", ur: "سب سے زیادہ" },
  cta: { en: "Order this box", ur: "یہ باکس منگوائیں" },
  pack: { en: "Pack price", ur: "پیک کی قیمت" },
  save: { en: "Save", ur: "بچت" },
  note: {
    en: `Free delivery on orders over Rs. ${FREE_THRESHOLD.toLocaleString("en-PK")} · Cash on delivery`,
    ur: `${FREE_THRESHOLD.toLocaleString("en-PK")} روپے سے اوپر مفت ڈلیوری · ادائیگی وصولی پر`,
  },
} as const;

function pkr(value: string): number {
  return Number(value.replace(/[^0-9]/g, "")) || 0;
}

/** Three bundle offers — the middle one carries the shop's weight. */
export function Bundles({ locale }: { locale: Locale }) {
  return (
    <section className="section-defer border-b border-border bg-bg" aria-labelledby="bundles-title">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
            {pick(COPY.script, locale)}
          </p>
          <h2
            id="bundles-title"
            className="mt-1 heading-riot type-section text-balance"
          >
            {pick(BUNDLES_HEADING.title, locale)}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.8] text-fg-muted">
            {pick(BUNDLES_HEADING.sub, locale)}
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3 lg:items-stretch">
          {BUNDLES.map((bundle, index) => {
            const featured = index === 1;
            const saving = bundle.was ? pkr(bundle.was) - pkr(bundle.price) : 0;
            return (
              <article
                key={bundle.id}
                className={`group relative flex flex-col overflow-hidden rounded-[4px] border-2 p-6 transition-all duration-500 ease-out-expo hover:-translate-y-2 sm:p-7 ${
                  featured
                    ? "border-[#14201a] bg-[#1e4d3b] text-[#fbf6ea] shadow-[5px_5px_0_0_#f79100] hover:shadow-[8px_11px_0_0_#f79100] lg:-mt-3 lg:mb-3"
                    : "border-fg/85 bg-surface shadow-[5px_5px_0_0_var(--gold)] hover:shadow-[8px_10px_0_0_var(--gold)]"
                }`}
              >
                {featured && (
                  <span className="absolute end-4 top-4 rotate-2 rounded-[4px] bg-[#f79100] px-2.5 py-1 font-riot-mono text-[9px] tracking-[0.14em] text-[#14201a] uppercase">
                    {pick(COPY.featured, locale)}
                  </span>
                )}

                <p
                  className={`font-riot-mono text-[9px] tracking-[0.18em] uppercase ${
                    featured ? "text-gold-bright" : "text-fg-subtle"
                  }`}
                >
                  Box {String(index + 1).padStart(2, "0")}
                  {bundle.badge ? ` · ${pick(bundle.badge, locale)}` : ""}
                </p>

                <h3 className="mt-3 heading-riot text-[2rem] leading-none">
                  {pick(bundle.name, locale)}
                </h3>
                <p
                  className={`mt-3 max-w-[34ch] text-[14px] leading-[1.7] ${
                    featured ? "text-[#fbf6ea]/80" : "text-fg-muted"
                  }`}
                >
                  {pick(bundle.blurb, locale)}
                </p>

                <ul className="mt-5 space-y-2.5 border-t pt-5" style={{ borderColor: featured ? "rgba(251,246,234,0.16)" : undefined }}>
                  {bundle.items.map((item) => (
                    <li key={item.en} className="flex items-start gap-2.5 text-[14px]">
                      <span
                        aria-hidden
                        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${
                          featured ? "bg-[#f79100] text-[#14201a]" : "bg-brand-soft text-brand"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={3.4}>
                          <path d="m5 13 4 4L19 7" />
                        </svg>
                      </span>
                      <span className={featured ? "text-[#fbf6ea]/80" : "text-fg-muted"}>
                        {pick(item, locale)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div
                  className="mt-auto flex items-end justify-between gap-3 border-t pt-5"
                  style={{ borderColor: featured ? "rgba(251,246,234,0.16)" : undefined }}
                >
                  <div>
                    <p
                      className={`font-riot-mono text-[9px] tracking-[0.18em] uppercase ${
                        featured ? "text-[#fbf6ea]/80" : "text-fg-subtle"
                      }`}
                    >
                      {pick(COPY.pack, locale)}
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-riot-display text-[2.6rem] leading-none tabular-nums">
                        {bundle.price}
                      </span>
                      {bundle.was && (
                        <span
                          className={`font-riot-mono text-[10px] line-through tabular-nums ${
                            featured ? "text-[#fbf6ea]/80" : "text-fg-subtle"
                          }`}
                        >
                          {bundle.was}
                        </span>
                      )}
                    </div>
                    {saving > 0 && (
                      <p
                        className={`mt-1 font-riot-mono text-[10px] tracking-[0.08em] uppercase ${
                          featured ? "text-gold-bright" : "text-brand"
                        }`}
                      >
                        {pick(COPY.save, locale)} {formatPrice(saving)}
                      </p>
                    )}
                  </div>
                  {bundle.badge && !featured && (
                    <span className="font-riot-mono text-[9px] tracking-[0.12em] text-[#1e4d3b] uppercase">
                      {pick(bundle.badge, locale)}
                    </span>
                  )}
                </div>

                <Link
                  href={`/${locale}${bundle.href}`}
                  className={`btn-riot-sm mt-5 hover:gap-3 ${
                    featured ? "btn-riot" : "btn-riot-outline"
                  }`}
                >
                  {pick(COPY.cta, locale)}
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-6 font-riot-mono text-[9px] tracking-[0.18em] text-fg-subtle uppercase">
          {pick(COPY.note, locale)}
        </p>
      </div>
    </section>
  );
}
