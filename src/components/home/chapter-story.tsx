import Image from "next/image";
import { CHAPTERS, CHAPTER_HEADING } from "@/lib/content/story";
import { pick } from "@/lib/content/landing";
import { upgradeProductImage } from "@/lib/content/media.server";
import type { Locale } from "@/lib/i18n/dictionaries";

const COPY = {
  script: { en: "From farm to pouch", ur: "کھیت سے تھیلی تک" },
} as const;

/** Four steps between the farm and the pouch, told as editorial rows. */
export function ChapterStory({ locale }: { locale: Locale }) {
  return (
    <section
      className="border-b border-border bg-surface"
      aria-labelledby="chapters-title"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
            {pick(COPY.script, locale)}
          </p>
          <h2
            id="chapters-title"
            className="mt-1 heading-riot type-section text-balance"
          >
            {pick(CHAPTER_HEADING.title, locale)}
          </h2>
          <p className="mt-4 max-w-xl text-[16px] leading-[1.8] text-fg-muted">
            {pick(CHAPTER_HEADING.sub, locale)}
          </p>
        </div>

        <div className="mt-4">
          {CHAPTERS.map((chapter, index) => (
            <article
              key={chapter.id}
              className="group grid gap-7 border-t border-border py-12 last:pb-0 lg:grid-cols-12 lg:gap-10 lg:py-16"
            >
              <div className="flex items-baseline gap-4 lg:order-1 lg:col-span-2 lg:flex-col lg:items-start lg:gap-2">
                <span className="num-ghost font-riot-display text-[2.6rem] leading-none tabular-nums transition-colors duration-500 group-hover:text-gold">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="font-riot-mono text-[9px] tracking-[0.16em] text-fg-subtle uppercase">
                  {pick(chapter.kicker, locale)}
                </p>
              </div>

              <div
                className={`lg:col-span-5 ${index % 2 === 0 ? "lg:order-2" : "lg:order-3"}`}
              >
                <h3 className="heading-riot text-[clamp(1.75rem,3vw,2.4rem)] leading-[0.98] text-balance">
                  {pick(chapter.title, locale)}{" "}
                  <span className="text-brand">{pick(chapter.accent, locale)}</span>
                </h3>
                <p className="mt-4 max-w-md text-[14px] leading-[1.8] text-fg-muted">
                  {pick(chapter.body, locale)}
                </p>

                <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-4">
                  {chapter.facts.map((fact) => (
                    <div key={pick(fact.label, "en")}>
                      <dt className="font-riot-mono text-[9px] tracking-[0.14em] text-fg-subtle uppercase">
                        {pick(fact.label, locale)}
                      </dt>
                      <dd className="mt-1.5 font-riot-mono text-[11px] font-medium">
                        {pick(fact.value, locale)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div
                className={`lg:col-span-5 ${index % 2 === 0 ? "lg:order-3" : "lg:order-2"}`}
              >
                <div className="product-stage relative aspect-4/5 overflow-hidden rounded-[4px] border-2 border-fg/85 shadow-[6px_6px_0_0_var(--gold)] sm:aspect-4/3">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -end-1 top-2 font-riot-display text-[7rem] leading-none text-fg/10 select-none"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Image
                    src={upgradeProductImage(chapter.image)}
                    alt={pick(chapter.title, locale)}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-contain p-8 transition-transform duration-700 ease-out-expo group-hover:scale-[1.05] sm:p-11"
                  />
                  <span
                    dir="ltr"
                    className="absolute bottom-0 start-0 border-t border-e border-[#14201a]/10 bg-[#fbf6ea]/75 px-3 py-1.5 font-riot-mono text-[9px] tracking-[0.16em] text-[#666e6a] uppercase backdrop-blur-sm"
                  >
                    {String(index + 1).padStart(2, "0")} / {String(CHAPTERS.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
