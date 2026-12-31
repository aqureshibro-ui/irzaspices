import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { Reveal } from "@/components/motion/reveal";

/** Wholesale strip: dark green band with CTA. */
export function WholesaleStrip({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 sm:pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl bg-brand px-7 py-12 text-brand-fg sm:px-14 sm:py-16">
          <div
            aria-hidden
            className="absolute -end-16 -top-16 h-64 w-64 rounded-full border-[32px] border-gold/20"
          />
          <div
            aria-hidden
            className="absolute -end-4 bottom-0 h-40 w-40 rounded-full border-[24px] border-brand-fg/10"
          />
          <div className="relative max-w-2xl">
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
              {dict.sections.wholesale}
            </p>
            <h2 className="heading-riot text-[clamp(2rem,3.8vw,2.9rem)] text-balance">
              {dict.sections.wholesaleSub}
            </h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/wholesale`}
                className="flex h-12 items-center rounded-full bg-gold px-7 text-sm font-semibold text-[#14201a] transition-transform duration-300 hover:scale-[1.03]"
              >
                {dict.sections.wholesaleCta}
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="flex h-12 items-center rounded-full border border-brand-fg/30 px-7 text-sm font-semibold transition-colors hover:border-gold hover:text-gold"
              >
                {dict.nav.contact}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
