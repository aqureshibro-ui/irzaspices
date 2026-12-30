import type { CSSProperties } from "react";
import type { Locale } from "@/lib/i18n/dictionaries";
import { HERO_PROOF, METRICS, pick } from "@/lib/content/landing";
import { StarRating } from "@/components/ui/star-rating";
import { CountUp } from "@/components/motion/count-up";
import { cn } from "@/lib/utils";

const ROTATE = [-1.25, 0.75, -0.5, 1] as const;

const COPY = {
  script: { en: "The proof", ur: "ثبوت" },
  title: { en: "Cooks keep the pouch, not the receipt.", ur: "باورچی تھیلی رکھتے ہیں، رسید نہیں۔" },
  note: { en: "Numbers from the kitchen · updated weekly", ur: "باورچی خانے کے اعداد · ہر ہفتے" },
} as const;

/** Social proof — the rating, then four figures at display scale. */
export function SocialProof({ locale }: { locale: Locale }) {
  return (
    <section aria-label={pick(HERO_PROOF.rating, locale)} className="border-b border-border bg-bg">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-8 border-b border-border pb-9">
          <div>
            <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.85rem]">
              {pick(COPY.script, locale)}
            </p>
            <h2 className="mt-1 heading-riot text-[clamp(2.35rem,4.6vw,3.6rem)] text-balance">
              {pick(COPY.title, locale)}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-riot-display text-5xl leading-none tracking-[0.01em]">
              {pick(HERO_PROOF.rating, locale).split(" ")[0]}
            </span>
            <span className="flex flex-col gap-1.5">
              <StarRating value={5} />
              <span className="font-riot-mono text-[11px] tracking-[0.1em] text-fg-muted uppercase">
                {pick(HERO_PROOF.kitchens, locale)}
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric, i) => (
            <div
              key={metric.label.en}
              style={{ "--m-rot": `${ROTATE[i % ROTATE.length]}deg` } as CSSProperties}
              className={cn(
                "group relative flex flex-col gap-2 border-border px-1 py-7 transition-[colors,rotate] duration-300 sm:px-5 sm:py-9",
                "rotate-(--m-rot) hover:rotate-0 hover:text-gold-ink",
                i % 2 === 1 && "border-s",
                i >= 2 && "border-t lg:border-t-0",
                i > 0 && "lg:border-s"
              )}
            >
              <span className="font-riot-mono text-[11px] tracking-[0.18em] text-fg-subtle uppercase">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="heading-riot type-figure transition-colors duration-300 group-hover:text-gold-ink">
                <CountUp value={metric.value} decimals={metric.decimals ?? 0} />
                <span className="text-gold-ink">{metric.suffix}</span>
              </p>
              <p className="font-riot-mono text-[10px] tracking-[0.14em] text-fg-muted uppercase">
                {pick(metric.label, locale)}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 font-riot-mono text-[11px] tracking-[0.18em] text-fg-subtle uppercase">
          {pick(COPY.note, locale)}
        </p>
      </div>
    </section>
  );
}
