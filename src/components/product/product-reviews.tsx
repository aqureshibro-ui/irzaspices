import { pick, type Bilingual } from "@/lib/content/landing";
import {
  getProductReviews,
  getProductSummary,
  getStoreReviews,
  REVIEW_SUMMARY,
  type Review,
} from "@/lib/content/reviews";
import type { Locale } from "@/lib/i18n/dictionaries";
import { StarRating } from "@/components/ui/star-rating";
import Image from "next/image";

const COPY = {
  eyebrow: { en: "Reviews", ur: "جائزے" },
  title: { en: "What cooks say after the first spoon", ur: "پہلے چمچ کے بعد لوگ کیا کہتے ہیں" },
  verified: { en: "Verified purchase", ur: "تصدیق شدہ خریداری" },
  cooks: { en: "Cooks", ur: "پکاتے ہیں" },
  distribution: { en: "How the stars land", ur: "ستارے کیسے گرتے ہیں" },
  shopWide: { en: "About the shop", ur: "دکان کے بارے میں" },
  ask: {
    en: "Bought a pouch? Send us a photo of the dish and we will add your review here.",
    ur: "پیکٹ خریدا؟ ہمیں کھانے کی تصویر بھیجیں اور ہم آپ کا جائزہ یہاں شامل کریں گے۔",
  },
  askLink: { en: "Send it on WhatsApp", ur: "واٹس ایپ پر بھیجیں" },
  reviews: { en: "reviews", ur: "جائزے" },
} satisfies Record<string, Bilingual>;

function formatDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-PK", {
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function ReviewCard({ review, locale }: { review: Review; locale: Locale }) {
  return (
    <figure className="flex h-full flex-col gap-4 rounded-[4px] border-2 border-fg/85 bg-surface p-6 shadow-[5px_5px_0_0_var(--gold)]">
      <div className="flex items-center justify-between gap-3">
        <StarRating value={review.stars} />
        <span className="font-riot-mono text-[10px] tracking-[0.12em] text-fg-subtle uppercase">
          {formatDate(review.date, locale)}
        </span>
      </div>

      <figcaption className="order-first">
        <p className="heading-riot text-xl leading-none">
          {pick(review.title, locale)}
        </p>
      </figcaption>

      <blockquote className="text-sm leading-relaxed text-fg-muted">
        “{pick(review.quote, locale)}”
      </blockquote>

      {review.cooks && (
        <p className="font-riot-mono text-[10px] tracking-[0.1em] text-fg-subtle uppercase">
          {pick(COPY.cooks, locale)}: {pick(review.cooks, locale)}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-4">
        {review.avatar && (
          <Image
            src={review.avatar}
            alt=""
            aria-hidden="true"
            width={44}
            height={44}
            className="review-avatar"
            style={{ animationDelay: `calc(var(--stagger) * 1px)` }}
          />
        )}
        <span className="text-sm font-semibold">{review.name}</span>
        <span className="text-xs text-fg-muted">· {review.city}</span>
        {review.verified && (
          <span className="ms-auto inline-flex items-center gap-1 font-riot-mono text-[9.5px] tracking-[0.08em] text-brand uppercase">
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden>
              <path d="m4 12.5 5 5L20 6.5" />
            </svg>
            {pick(COPY.verified, locale)}
          </span>
        )}
      </div>
    </figure>
  );
}

/**
 * PDP review block: the product's aggregate, the star distribution and the
 * reviews themselves. Server-rendered — nothing here needs to hydrate.
 */
export function ProductReviews({
  slug,
  locale,
  whatsappHref,
}: {
  slug: string;
  locale: Locale;
  whatsappHref: string;
}) {
  const summary = getProductSummary(slug);
  const reviews = getProductReviews(slug);
  const storeReviews = getStoreReviews(2);
  const shown = [...reviews, ...storeReviews];

  return (
    <section
      aria-labelledby="reviews-heading"
      className="mt-16 border-t-2 border-fg/85 pt-10 sm:mt-24 sm:pt-14"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.32fr)_minmax(0,0.68fr)] lg:gap-14">
        {/* Summary rail */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="font-riot-mono text-[11px] tracking-[0.18em] text-gold-ink uppercase">
            {pick(COPY.eyebrow, locale)}
          </p>
          <h2
            id="reviews-heading"
            className="mt-3 font-riot-display text-4xl leading-[0.9] tracking-tight uppercase sm:text-5xl"
          >
            {pick(COPY.title, locale)}
          </h2>

          <div className="mt-6 flex items-end gap-3">
            <span className="font-riot-display text-6xl leading-none">
              {summary.rating.toFixed(1)}
            </span>
            <div className="pb-1">
              <StarRating value={Math.round(summary.rating)} size="md" />
              <p className="mt-1 font-riot-mono text-[10.5px] tracking-[0.1em] text-fg-muted uppercase">
                {summary.count.toLocaleString("en-US")} {pick(COPY.reviews, locale)}
              </p>
            </div>
          </div>

          <dl className="mt-7 space-y-2">
            <div className="mb-2 font-riot-mono text-[10px] tracking-[0.12em] text-fg-subtle uppercase">
              {pick(COPY.distribution, locale)}
            </div>
            {REVIEW_SUMMARY.distribution.map((row) => (
              <div key={row.stars} className="flex items-center gap-2.5">
                <dt className="w-8 shrink-0 font-riot-mono text-[10px] text-fg-muted tabular-nums">
                  {row.stars}★
                </dt>
                <dd className="flex flex-1 items-center gap-2.5">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <span
                      className="block h-full rounded-full bg-gold"
                      style={{ width: `${row.percent}%` }}
                    />
                  </span>
                  <span className="w-8 text-right font-riot-mono text-[10px] text-fg-subtle tabular-nums">
                    {row.percent}%
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 rounded-[4px] border border-border bg-surface-2/70 p-4">
            <p className="text-xs leading-relaxed text-fg-muted">{pick(COPY.ask, locale)}</p>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label={pick(COPY.askLink, locale)}
                className="mt-3 inline-flex items-center gap-1.5 font-riot-mono text-[10.5px] tracking-[0.1em] text-brand uppercase underline decoration-gold decoration-2 underline-offset-4 hover:text-gold"
              >
                {pick(COPY.askLink, locale)} ↗
              </a>
            ) : null}
          </div>
        </div>

        {/* Review cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          {shown.map((review, index) => (
            <div
              key={review.id}
              className={review.product === "store" ? "sm:col-span-2" : ""}
              style={{ ["--stagger" as string]: index * 70 }}
            >
              <ReviewCard review={review} locale={locale} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
