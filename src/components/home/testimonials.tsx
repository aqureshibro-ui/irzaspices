import type { Locale } from "@/lib/i18n/dictionaries";
import Link from "next/link";
import Image from "next/image";
import { pick, type Bilingual } from "@/lib/content/landing";
import {
  getFeaturedReviews,
  REVIEW_SUMMARY,
  type Review,
} from "@/lib/content/reviews";
import { VERIFY_NOTE, reviewCount } from "@/lib/content/proof";
import { StarRating } from "@/components/ui/star-rating";
import { AnimeReveal } from "@/components/motion/anime-reveal";

const COPY = {
  eyebrow: { en: "From the kitchen", ur: "باورچی خانے سے" },
  title: {
    en: "Three spoons in, they stopped buying the supermarket one.",
    ur: "تین چمچ بعد، انہوں نے سپر مارکیٹ والا خریدنا چھوڑ دیا۔",
  },
  sub: {
    en: `Six of the ${reviewCount()} reviews left by cooks across Pakistan — unedited, names shortened, one per pouch.`,
    ur: `پاکستان بھر کے باورچیوں کے ${reviewCount()} جائزوں میں سے چھ — بغیر ترمیم، مختصر نام، ہر پیکٹ کا ایک۔`,
  },
  verified: { en: "Verified order", ur: "تصدیق شدہ آرڈر" },
  reviews: { en: "reviews", ur: "جائزے" },
  how: { en: "How verification works", ur: "تصدیق کیسے ہوتی ہے" },
} satisfies Record<string, Bilingual>;

/** A kitchen photo per review — the spice or the work behind it. */
const REVIEW_PHOTOS: Record<string, string> = {
  "garam-masala": "/photos/spice-bowls.jpg",
  turmeric: "/photos/stone-grinding.jpg",
  "red-chilli-powder": "/photos/sun-dried-chillies.jpg",
  "black-pepper": "/photos/stone-ground.jpg",
  "fennel-seeds": "/photos/spices-flatlay.jpg",
  store: "/products/irza-collection.png",
};

function photoFor(review: Review): string {
  return REVIEW_PHOTOS[review.product] ?? "/photos/spices-flatlay.jpg";
}

/** Pinned-note wall of reviews, in the hero's voice. */
export function Testimonials({ locale }: { locale: Locale }) {
  const reviews = getFeaturedReviews(6);
  const tilt = ["-rotate-1", "rotate-1", "-rotate-[0.6deg]", "rotate-[0.8deg]", "-rotate-1", "rotate-1"];

  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
              {pick(COPY.eyebrow, locale)}
            </p>
            <h2 className="mt-1 font-riot-display text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.88] tracking-tight uppercase text-balance">
              {pick(COPY.title, locale)}
            </h2>
            <p className="mt-4 max-w-xl font-riot-mono text-[12px] leading-[1.75] text-fg-muted">
              {pick(COPY.sub, locale)}
            </p>
          </div>

          <div className="flex shrink-0 -rotate-1 items-center gap-3 rounded-[4px] border-2 border-fg/85 bg-surface px-4 py-3 shadow-[4px_4px_0_0_var(--gold)] transition-transform duration-500 hover:rotate-0">
            <span className="font-riot-display text-4xl leading-none">
              {REVIEW_SUMMARY.rating.toFixed(1)}
            </span>
            <div>
              <StarRating value={5} />
              <p className="mt-1 font-riot-mono text-[11px] tracking-[0.12em] text-fg-muted uppercase">
                {REVIEW_SUMMARY.count.toLocaleString("en-US")} {pick(COPY.reviews, locale)}
              </p>
            </div>
          </div>
        </div>

        <AnimeReveal className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, i) => (
            <figure
              key={review.id}
              data-anime
              className={`group relative flex h-full flex-col overflow-hidden rounded-[4px] border border-border bg-surface shadow-[0_10px_24px_-18px_rgb(20_32_26_/_0.5)] transition-all duration-500 ease-out-expo hover:-translate-y-1.5 hover:rotate-0 hover:border-gold/60 hover:shadow-[0_24px_44px_-28px_rgb(20_32_26_/_0.55)] ${tilt[i % tilt.length]}`}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                <Image
                  src={photoFor(review)}
                  alt={
                    review.product === "store"
                      ? "IRZA spice pouches"
                      : `${review.product.replace(/-/g, " ")} — IRZA customer review`
                  }
                  width={800}
                  height={500}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.05]"
                />
                {review.verified && (
                  <span className="absolute end-3 top-3 rotate-2 rounded-[2px] border border-gold/50 bg-[#fbf6ea]/95 px-2 py-1 font-riot-mono text-[9px] tracking-[0.14em] text-gold-ink uppercase shadow-[2px_2px_0_0_rgb(20_32_26_/_0.18)]">
                    {pick(COPY.verified, locale)}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex items-center justify-between gap-3">
                  <StarRating value={review.stars} />
                  {review.cooks && (
                    <span className="truncate font-riot-mono text-[9px] tracking-[0.12em] text-fg-subtle uppercase">
                      {pick(review.cooks, locale)}
                    </span>
                  )}
                </div>

                <p className="heading-riot max-w-[22ch] text-[1.5rem] leading-[1.02] text-balance">
                  {pick(review.title, locale)}
                </p>

                <blockquote className="text-[14px] leading-[1.7] text-fg-muted">
                  “{pick(review.quote, locale)}”
                </blockquote>

                <figcaption className="mt-auto flex items-center gap-3 border-t border-border pt-4">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand font-riot-display text-lg leading-none text-brand-fg">
                    {review.name.charAt(0)}
                  </span>
                  <div>
                    <p dir="ltr" className="text-[14px] font-semibold">
                      {review.name}
                    </p>
                    <p className="font-riot-mono text-[9px] tracking-[0.14em] text-fg-subtle uppercase">
                      {review.city}
                    </p>
                  </div>
                </figcaption>
              </div>
            </figure>
          ))}
        </AnimeReveal>

        <p className="mt-10 max-w-3xl font-riot-mono text-[12px] leading-[1.8] text-fg-subtle">
          {pick(VERIFY_NOTE, locale)}{" "}
          <Link
            href={`/${locale}/contact#faqs`}
            className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:text-fg"
          >
            {pick(COPY.how, locale)}
          </Link>
        </p>
      </div>
    </section>
  );
}
