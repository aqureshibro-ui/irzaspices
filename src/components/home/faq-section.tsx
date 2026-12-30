import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/dictionaries";
import { FAQS, pick, type Bilingual } from "@/lib/content/landing";

const HEADING = {
  script: { en: "Before you buy", ur: "خریدنے سے پہلے" },
  title: { en: "Common questions", ur: "عام سوالات" },
  sub: {
    en: "Purity, price, delivery, freshness, returns. If your question is not here, ask us and a person will reply.",
    ur: "خالص پن، قیمت، ڈلیوری، تازگی، واپسی۔ اگر آپ کا سوال یہاں نہیں تو ہمیں پوچھیں، ایک حقیقی شخص جواب دیتا ہے۔",
  },
  cta: { en: "Talk to us", ur: "ہم سے بات کریں" },
} satisfies Record<"script" | "title" | "sub" | "cta", Bilingual>;

/**
 * Framework section 6 — FAQs.
 * Native <details> keeps it keyboard-accessible and JS-free; the answer
 * height animates where `::details-content` is supported.
 */
export function FaqSection({ locale }: { locale: Locale }) {
  return (
    <section id="faq" className="border-b border-border bg-bg">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div>
              <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
                {pick(HEADING.script, locale)}
              </p>
              <h2 className="mt-1 heading-riot type-section text-balance">
                {pick(HEADING.title, locale)}
              </h2>
              <p className="mt-5 max-w-md text-[14px] leading-[1.8] text-fg-muted">
                {pick(HEADING.sub, locale)}
              </p>
              <Link
                href={`/${locale}/contact`}
                className="arrow-link mt-7 inline-flex items-center gap-2 font-riot-mono text-[10px] font-medium tracking-[0.16em] text-brand uppercase transition-colors hover:text-fg"
              >
                <span className="link-sweep">{pick(HEADING.cta, locale)}</span>
                <ArrowRight size={14} aria-hidden />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {FAQS.map((faq, index) => (
              <details key={faq.q.en} className="faq-item group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-6 marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-bg">
                  <span className="flex items-baseline gap-4">
                    <span className="font-riot-mono text-[9px] tracking-[0.14em] text-fg-subtle tabular-nums transition-colors group-hover:text-gold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="heading-riot text-[1.3rem] leading-[1.05] transition-colors duration-300 group-hover:text-brand sm:text-[1.5rem]">
                      {pick(faq.q, locale)}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-lg leading-none text-fg-muted transition-all duration-500 ease-out-expo group-hover:border-gold group-hover:text-gold group-open:rotate-45 group-open:border-gold group-open:bg-gold group-open:text-[#14201a]"
                  >
                    +
                  </span>
                </summary>
                <div className="pb-6 ps-9">
                  <p className="max-w-2xl border-s border-gold/50 ps-4 text-[14px] leading-[1.8] text-fg-muted">
                    {pick(faq.a, locale)}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
