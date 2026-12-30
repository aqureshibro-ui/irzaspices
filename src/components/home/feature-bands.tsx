import Image from "next/image";
import { BANDS, BANDS_HEADING } from "@/lib/content/story";
import { pick } from "@/lib/content/landing";
import { upgradeProductImage } from "@/lib/content/media.server";
import type { Locale } from "@/lib/i18n/dictionaries";
import { AnimeReveal } from "@/components/motion/anime-reveal";

const COPY = {
  script: { en: "Three promises, kept", ur: "تین وعدے، پورے" },
} as const;

/** Three spreads: the claim, the reason, the proof. Image pinned, copy rides. */
export function FeatureBands({ locale }: { locale: Locale }) {
  return (
    <section className="border-b border-border bg-bg" aria-labelledby="bands-title">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
            {pick(COPY.script, locale)}
          </p>
          <h2
            id="bands-title"
            className="mt-1 heading-riot type-section text-balance"
          >
            {pick(BANDS_HEADING.title, locale)}
          </h2>
          <p className="mt-4 max-w-xl text-[16px] leading-[1.8] text-fg-muted">
            {pick(BANDS_HEADING.sub, locale)}
          </p>
        </div>

        <div>
          {BANDS.map((band, index) => (
            <article
              key={band.id}
              className="group grid items-start gap-8 border-b border-border py-12 last:border-0 lg:grid-cols-12 lg:gap-14 lg:py-20"
            >
              <div
                className={`lg:col-span-5 ${
                  index % 2 === 0 ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="lg:sticky lg:top-32 lg:self-start">
                  <div className="flex items-center gap-3">
                    <span className="font-riot-display text-[2rem] leading-none text-gold-ink tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="h-px w-10 bg-border-strong" aria-hidden />
                    <span className="font-riot-mono text-[10px] tracking-[0.18em] text-fg-subtle uppercase">
                      Promise {String(index + 1).padStart(2, "0")} / 03
                    </span>
                  </div>

                  <h3 className="mt-4 max-w-lg heading-riot text-[clamp(1.9rem,3.4vw,2.7rem)] leading-[0.95] text-balance">
                    {pick(band.title, locale)}{" "}
                    <span className="text-brand">{band.accent ? pick(band.accent, locale) : null}</span>
                  </h3>
                  <p className="mt-4 max-w-md text-[14px] leading-[1.8] text-fg-muted">
                    {pick(band.body, locale)}
                  </p>

                  <ul className="mt-6 flex flex-wrap gap-2">
                    {band.proof.map((item) => (
                      <li
                        key={pick(item, "en")}
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 font-riot-mono text-[10px] tracking-[0.08em] text-fg uppercase transition-colors duration-300 hover:border-gold"
                      >
                        <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
                        {pick(item, locale)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div
                className={`lg:col-span-7 ${
                  index % 2 === 0 ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <AnimeReveal>
                  <div
                    data-anime
                    className="product-stage relative aspect-4/5 overflow-hidden rounded-[4px] border-2 border-fg/85 shadow-[6px_6px_0_0_var(--gold)] sm:aspect-4/3 lg:aspect-[4/3.4]"
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -start-2 -top-7 font-riot-display text-[9rem] leading-none text-fg/10 select-none sm:text-[12rem]"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Image
                      src={upgradeProductImage(band.image)}
                      alt={pick(band.title, locale)}
                      fill
                      sizes="(max-width: 1024px) 100vw, 56vw"
                      className="object-contain p-8 transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] sm:p-12"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[#14201a]/10 bg-[#fbf6ea]/70 px-4 py-2.5 font-riot-mono text-[10px] tracking-[0.16em] text-[#666e6a] uppercase backdrop-blur-sm">
                      <span>{pick(band.title, locale)}</span>
                      <span>Stone-ground · Karachi</span>
                    </span>
                  </div>
                </AnimeReveal>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
