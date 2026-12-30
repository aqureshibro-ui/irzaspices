import { OrderDemo } from "@/components/stageshow/order-demo";
import type { Locale } from "@/lib/i18n/dictionaries";

const COPY = {
  en: {
    title: "Ordering takes about a minute.",
    sub: "Pick a spice, check the cart, place the order. No account needed, and the rider takes the cash at your door.",
    hint: "Interactive demo — your real cart stays in the header. Try it: add a spice, open the cart, place the order.",
  },
  ur: {
    title: "آرڈر دینے میں ایک منٹ لگتا ہے۔",
    sub: "مصالحہ چنیں، کارٹ دیکھیں، آرڈر کر دیں۔ اکاؤنٹ کی ضرورت نہیں، رائڈر دروازے پر نقدی لے گا۔",
    hint: "Interactive demo — your real cart stays in the header. Try it: add a spice, open the cart, place the order.",
  },
} as const;

/** The ordering flow, shown rather than described. */
export function OrderDemoSection({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  return (
    <section
      className="section-defer border-b border-border bg-bg"
      aria-labelledby="order-demo-title"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
            {locale === "ur" ? "ایک منٹ کا کام" : "A minute at most"}
          </p>
          <h2
            id="order-demo-title"
            className="mt-1 heading-riot type-section text-balance"
          >
            {copy.title}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.8] text-fg-muted">
            {copy.sub}
          </p>
        </div>

        <div
          className="mt-10 pb-2 [mask-image:linear-gradient(to_bottom,#000_0,#000_calc(100%_-_24px),transparent_100%)]"
          dir="ltr"
        >
          <OrderDemo />
        </div>
        <p className="mt-5 font-riot-mono text-[12px] uppercase tracking-[0.1em] text-fg-muted">
          {copy.hint}
        </p>
      </div>
    </section>
  );
}
