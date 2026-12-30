import type { Locale } from "@/lib/i18n/dictionaries";
import { PROBLEM, pick } from "@/lib/content/landing";

const COPY = {
  script: { en: "The honest problem", ur: "سچی بات" },
  stamp: { en: "Half the packet is filler", ur: "آدھی تھیلی بھرائی ہے" },
} as const;

/**
 * Names the problem plainly, then says what it costs. The cost is set as a
 * red-ruled footnote; the numeral ghosts in until you stop on the row.
 */
export function ProblemStatement({ locale }: { locale: Locale }) {
  return (
    <section className="border-b border-border bg-bg">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
              {pick(COPY.script, locale)}
            </p>
            <h2 className="mt-1 heading-riot type-section text-balance">
              {pick(PROBLEM.title, locale)}
            </h2>
            <p className="mt-6 max-w-md text-[16px] leading-[1.8] text-fg-muted">
              {pick(PROBLEM.sub, locale)}
            </p>
            <p className="mt-4 max-w-md text-[16px] leading-[1.8] text-fg-muted">
              {pick(PROBLEM.closing, locale)}
            </p>

            <span className="mt-8 inline-flex -rotate-2 items-center gap-2 border-2 border-danger px-3.5 py-2 font-riot-mono text-[10px] tracking-[0.16em] text-danger uppercase">
              <span aria-hidden>✕</span>
              {pick(COPY.stamp, locale)}
            </span>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {PROBLEM.items.map((item, index) => (
              <div
                key={item.title.en}
                className="group grid grid-cols-[auto_1fr] items-start gap-5 py-8 transition-transform duration-500 ease-out-expo hover:translate-x-1.5 sm:gap-8 sm:py-10"
              >
                <span
                  aria-hidden
                  className="num-ghost font-riot-display text-[3.4rem] leading-none tabular-nums transition-colors duration-500 sm:text-[4.4rem]"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="border-s border-border ps-5 transition-colors duration-500 group-hover:border-gold sm:ps-7">
                  <h3 className="heading-riot text-[1.6rem] leading-[1] transition-colors duration-300 group-hover:text-brand sm:text-[1.9rem]">
                    {pick(item.title, locale)}
                  </h3>
                  <p className="mt-2.5 max-w-xl text-[14px] leading-[1.75] text-fg-muted">
                    {pick(item.body, locale)}
                  </p>
                  <p className="mt-3.5 flex items-center gap-2.5 font-riot-mono text-[10px] tracking-[0.14em] text-danger uppercase">
                    <span className="h-px w-5 bg-current" aria-hidden />
                    {pick(item.cost, locale)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
