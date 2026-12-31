import Link from "next/link";
import Image from "next/image";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { Reveal } from "@/components/motion/reveal";

/** Story teaser: image + editorial copy + CTA. */
export function StoryTeaser({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative">
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-surface-2">
            <Image
              src="/products/irza-collection.png"
              alt="IRZA spice collection — Karachi, Pakistan"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="grain absolute inset-0" aria-hidden />
          </div>
          <div className="absolute -bottom-5 end-5 hidden rounded-2xl border border-border bg-gold px-6 py-4 shadow-md sm:block">
            <p className="font-display text-2xl font-semibold text-[#14201a]">2019</p>
            <p className="text-[11px] font-bold tracking-widest text-[#14201a]/70 uppercase">
              Karachi
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {dict.sections.story}
          </p>
          <h2 className="heading-riot text-[clamp(2.4rem,4.6vw,3.6rem)] text-balance">
            {dict.sections.storySub}
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-fg-muted">
            {dict.brand.claim}
          </p>
          <Link
            href={`/${locale}/story`}
            className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full border border-border px-7 text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            {dict.hero.ctaSecondary}
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
