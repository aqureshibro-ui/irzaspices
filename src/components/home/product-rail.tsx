import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedProducts } from "@/lib/catalog";
import { RAIL_HEADING, RAIL_SPECS } from "@/lib/content/story";
import { pick } from "@/lib/content/landing";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/dictionaries";
import { AnimeReveal } from "@/components/motion/anime-reveal";
import { ShelfNav } from "@/components/home/shelf-nav";

const COPY = {
  script: { en: "The shelf, this week", ur: "اس ہفتے کی الماری" },
  view: { en: "All spices", ur: "سب مصالحے" },
  drag: { en: "Drag to browse", ur: "دیکھنے کے لیے کھینچیں" },
  per: { en: "per 100 g", ur: "فی 100 گرام" },
  allergens: {
    en: "Allergens: packed in a facility that also handles mustard and sesame.",
    ur: "الرجی: وہی جگہ جہاں سرسوں اور تل بھی سنبھالے جاتے ہیں۔",
  },
  storage: {
    en: "Store airtight, away from sunlight; best within 6–9 months.",
    ur: "ہوا بند رکھیں، دھوپ سے دور؛ 6–9 ماہ تک بہترین۔",
  },
  facts: {
    en: "Every pouch holds one spice, ground that week, with nothing added. Allergens: packed in a facility that also handles mustard and sesame. Store airtight, away from sunlight; best within 6–9 months.",
    ur: "ہر پیکٹ میں ایک ہی مصالحہ ہے، اسی ہفتے پیسا گیا، بغیر کسی اضافے کے۔ الرجی: یہ مصالحہ ایسی جگہ پیک ہوتا ہے جہاں سرسوں اور تل بھی سنبھالے جاتے ہیں۔ ہوا بند رکھیں، دھوپ سے دور؛ 6 سے 9 ماہ تک بہترین۔",
  },
  claims: {
    en: [
      "250 g pouches",
      "Ground weekly",
      "Lot-dated",
      "Free delivery over Rs. 3,000",
      "Cash on delivery",
      "Ships nationwide",
    ],
    ur: [
      "250 گرام پیکٹ",
      "ہر ہفتے پیسا",
      "بیچ کی تاریخ",
      "3,000 روپے سے اوپر مفت ڈلیوری",
      "ادائیگی موقع پر",
      "پورے ملک میں ڈلیوری",
    ],
  },
} as const;

/** Grams in a net-weight string such as "250g" or "1kg". */
function gramsOf(weight: string): number | null {
  const match = weight.match(/(\d+(?:\.\d+)?)\s*(kg|g)/i);
  if (!match) return null;
  const amount = Number(match[1]);
  return /kg/i.test(match[2]) ? amount * 1000 : amount;
}

/** Product shelf — a dark green band of cream cards, cut by a claim ticker. */
export async function ProductRail({ locale }: { locale: Locale }) {
  const items = (await getFeaturedProducts(8)).slice(0, 6);

  if (items.length === 0) return null;

  return (
    <section
      className="relative overflow-hidden bg-[#1e4d3b] text-[#fbf6ea]"
      aria-labelledby="rail-title"
    >
      {/* Claim ticker: the hero's torn foot lands on this band */}
      <div className="marquee-strip border-b border-[#fbf6ea]/12 bg-[#163a2c]">
        <div
          className="marquee-strip__track py-2.5"
          style={{ "--marquee-dur": "34s" } as React.CSSProperties}
        >
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex items-center">
              {COPY.claims[locale].map((claim) => (
                <span
                  key={`${copy}-${claim}`}
                  className="flex items-center gap-5 whitespace-nowrap pe-5 font-riot-mono text-[10px] tracking-[0.2em] text-[#fbf6ea]/80 uppercase"
                >
                  <span className="text-[#f79100]" aria-hidden>
                    ✦
                  </span>
                  {claim}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="script-accent script-accent--bright -rotate-1 text-[1.65rem] sm:text-[1.9rem]">
              {pick(COPY.script, locale)}
            </p>
            <h2
              id="rail-title"
              className="mt-2 heading-riot text-[clamp(2.35rem,4.6vw,3.6rem)] text-balance text-[#fbf6ea]"
            >
              {pick(RAIL_HEADING.title, locale)}
            </h2>
            <h3 className="mt-3 font-sans text-[clamp(1.1rem,1.8vw,1.4rem)] font-medium tracking-[0.01em] text-[#fbf6ea]/80">
              {pick(RAIL_HEADING.titleRest, locale)}
            </h3>
            <p className="mt-4 max-w-md font-riot-mono text-[12px] leading-[1.75] text-[#fbf6ea]/80">
              {pick(RAIL_HEADING.sub, locale)}
            </p>
          </div>

          <Link
            href={`/${locale}/shop`}
            className="arrow-link group inline-flex items-center gap-2 font-riot-mono text-[11px] font-medium tracking-[0.16em] text-gold-bright uppercase transition-colors hover:text-[#fbf6ea]"
          >
            <span className="link-sweep">{pick(COPY.view, locale)}</span>
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>

        <AnimeReveal
          id="rail-carousel"
          tabIndex={0}
          role="region"
          aria-label={
            locale === "ur" ? "مصالحوں کی الماری" : "Spice shelf carousel"
          }
          className="shelf-scrollbar -mx-4 mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-2 sm:mx-0 sm:px-0"
          delayStep={70}
        >
          {items.map((product, index) => {
            const specs = RAIL_SPECS[product.slug] ?? [];
            const name = product.name[locale] ?? product.name.en;
            const image = product.images[0] ?? "/products/irza-collection.png";
            const grams = gramsOf(product.netWeight);
            const pricePer100 = grams ? Math.round((product.price / grams) * 100) : null;

            return (
              <Link
                key={product.slug}
                href={`/${locale}/shop/${product.slug}`}
                data-anime
                data-cursor-label={locale === "ur" ? "دیکھیں" : "View"}
                className="theme-paper group relative flex w-[252px] shrink-0 snap-start flex-col rounded-[4px] border-2 border-[#14201a]/85 bg-[#fbf6ea] p-2.5 text-[#14201a] shadow-[5px_5px_0_0_#f79100] transition-all duration-500 ease-out-expo hover:-translate-y-2 hover:-rotate-[0.5deg] hover:shadow-[8px_10px_0_0_#f79100] sm:w-[270px]"
              >
                <div className="pack-stage relative aspect-square overflow-hidden rounded-[4px]">
                  <Image
                    src={image}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 252px, 270px"
                    className="object-contain p-3 transition-transform duration-700 ease-out-expo group-hover:scale-[1.06]"
                  />
                  <span className="absolute start-2.5 top-2.5 font-riot-mono text-[9px] tracking-[0.14em] text-fg-subtle tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden
                    className="absolute end-2.5 top-2.5 grid h-7 w-7 translate-x-1 place-items-center rounded-full bg-[#14201a] text-[#fbf6ea] opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100"
                  >
                    <ArrowRight size={13} />
                  </span>
                </div>

                <div className="mt-3.5 flex flex-1 flex-col px-0.5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="heading-riot text-[1.45rem] leading-[0.95]">{name}</h3>
                    <span className="shrink-0 font-riot-display text-[1.15rem] leading-none tracking-[0.02em] text-[#1e4d3b] tabular-nums">
                      {formatPrice(product.price)}
                    </span>
                  </div>

                  {specs.length > 0 && (
                    <dl className="mt-3 space-y-1.5 border-t border-[#14201a]/12 pt-3">
                      {specs.map((spec) => (
                        <div
                          key={spec.label.en}
                          className="flex items-baseline justify-between gap-2"
                        >
                          <dt className="font-riot-mono text-[9px] tracking-[0.1em] text-[#5b6660] uppercase">
                            {pick(spec.label, locale)}
                          </dt>
                          <dd className="font-riot-mono text-[10px] font-medium">
                            {pick(spec.value, locale)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="group/specs relative mt-auto pt-3">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-riot-mono text-[9px] tracking-[0.1em] text-fg-subtle uppercase">
                      <span>{product.netWeight}</span>
                      {pricePer100 ? (
                        <>
                          <span className="text-[#f79100]">●</span>
                          <span>
                            {formatPrice(pricePer100)} {pick(COPY.per, locale)}
                          </span>
                        </>
                      ) : null}
                      <span className="ms-auto text-[#14201a]/40" aria-hidden>
                        ⓘ
                      </span>
                    </p>

                    <div className="pointer-events-none absolute inset-x-0 bottom-full z-20 mb-2 translate-y-1 rounded-[16px] border-2 border-[#14201a]/15 bg-[#fbf6ea] p-3 opacity-0 shadow-[4px_4px_0_0_#f79100] transition-all duration-200 group-hover/specs:pointer-events-auto group-hover/specs:translate-y-0 group-hover/specs:opacity-100 group-focus-within/specs:pointer-events-auto group-focus-within/specs:translate-y-0 group-focus-within/specs:opacity-100 pointer-coarse:pointer-events-auto pointer-coarse:translate-y-0 pointer-coarse:opacity-100">
                      <p className="font-riot-mono text-[10px] font-medium tracking-[0.02em] text-[#14201a]">
                        {product.netWeight}
                        {pricePer100
                          ? ` · ${formatPrice(pricePer100)} ${pick(COPY.per, locale)}`
                          : ""}
                      </p>
                      <p className="mt-1.5 font-riot-mono text-[12px] leading-relaxed tracking-[0.04em] text-[#5b6660] uppercase">
                        {pick(COPY.allergens, locale)}
                      </p>
                      <p className="mt-1 font-riot-mono text-[12px] leading-relaxed tracking-[0.04em] text-[#5b6660] uppercase">
                        {pick(COPY.storage, locale)}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </AnimeReveal>

        <ShelfNav
          targetId="rail-carousel"
          dragLabel={pick(COPY.drag, locale)}
          prevLabel={locale === "ur" ? "پچھلے مصالحے" : "Previous spices"}
          nextLabel={locale === "ur" ? "اگلے مصالحے" : "Next spices"}
        />

        <p className="mt-5 max-w-3xl border-t border-[#fbf6ea]/12 pt-4 font-riot-mono text-[12px] leading-[1.8] text-[#fbf6ea]/80">
          {pick(COPY.facts, locale)}
        </p>
      </div>
    </section>
  );
}
