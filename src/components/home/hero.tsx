import Link from "next/link";
import Image from "next/image";
import { StarRating } from "@/components/ui/star-rating";
import { HERO_PROOF, pick } from "@/lib/content/landing";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";

/** Hero — headline, one sentence of proof, two actions, the collection plate. */
export function Hero({
  dict,
  locale,
  image,
}: {
  dict: Dictionary;
  locale: Locale;
  image: string;
}) {
  const isRtl = locale === "ur";
  const lines = [dict.hero.title1, dict.hero.title2, dict.hero.title3];
  const promises = [
    dict.marquee.noFillers,
    dict.marquee.noColour,
    dict.marquee.noPreservatives,
  ];

  return (
    <section className="border-b border-border" aria-label={dict.brand.tagline}>
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:pt-20 lg:pb-24">
        <div>
          <p className="text-sm text-fg-muted">{dict.hero.eyebrow}</p>

          <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.05] font-medium tracking-tight">
            {lines.map((line, i) => (
              <span key={line} className="block">
                {i === 2 ? <span className="text-brand">{line}</span> : line}
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-fg-muted">
            {dict.hero.sub}
          </p>

          <p className="mt-4 text-sm text-fg-subtle">
            {promises.join(isRtl ? "، " : " · ")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/shop`}
              className="flex h-12 items-center rounded-full bg-brand px-7 text-sm font-semibold text-brand-fg transition-colors hover:bg-brand-strong"
            >
              {dict.hero.ctaPrimary}
            </Link>
            <Link
              href={`/${locale}/story`}
              className="flex h-12 items-center rounded-full border border-border-strong px-7 text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
            >
              {dict.hero.ctaSecondary}
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-6">
            <StarRating value={5} label={pick(HERO_PROOF.rating, locale)} />
            <p className="text-sm text-fg-muted">{pick(HERO_PROOF.rating, locale)}</p>
            <p className="text-sm text-fg-subtle">{pick(HERO_PROOF.kitchens, locale)}</p>
          </div>
        </div>

        <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-border bg-surface-2 sm:aspect-4/3 lg:aspect-4/5">
          <Image
            src={image}
            alt="IRZA premium spice collection"
            className="h-full w-full object-cover"
            width={1536}
            height={1024}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 50vw"
            priority
          />
        </div>
      </div>
    </section>
  );
}
