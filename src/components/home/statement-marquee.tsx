import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Oversized statement marquee (Griph-style energy): large display type
 * scrolling slowly, alternating solid and outlined words.
 */
export function StatementMarquee({ locale }: { locale: Locale }) {
  const words =
    locale === "ur"
      ? ["خالص", "گھریلو", "مصالحے", "چھوٹا بیچ", "ہاتھ سے پیسا"]
      : ["Pure", "Homemade", "Spices", "Small batch", "Hand ground"];

  return (
    <div
      className="overflow-hidden border-b border-border bg-brand py-5 text-brand-fg sm:py-7"
      aria-hidden
    >
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-8 pe-8 sm:gap-12 sm:pe-12">
            {words.map((word, index) => (
              <span key={`${copy}-${word}`} className="flex items-center gap-8 sm:gap-12">
                <span
                  className={`font-display text-4xl leading-none font-medium tracking-tight whitespace-nowrap sm:text-6xl lg:text-7xl ${
                    index % 2 === 0
                      ? ""
                      : "text-transparent [-webkit-text-stroke:1px_var(--color-brand-fg)]"
                  }`}
                >
                  {word}
                </span>
                <span className="text-xl text-gold sm:text-2xl" aria-hidden>
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
