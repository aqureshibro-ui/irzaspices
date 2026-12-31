import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "@/lib/i18n/dictionaries";
import { getActiveProducts } from "@/lib/catalog";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { BlendLab, type BlendItem } from "./blend-lab";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title:
      locale === "ur"
        ? "اپنا مصالحہ بنائیں — IRZA مصالحے"
        : "Blend Lab — IRZA Spices",
    description:
      locale === "ur"
        ? "تین IRZA مصالحے منتخب کریں اور ہم اپنے بتائے ہوئے تناسب میں تازہ پیس کر دیں۔"
        : "Pick three IRZA spices and we grind them together to order — a masala made to your ratio.",
    path: `/${locale}/masala`,
    locale,
  });
}

function localized(value: unknown, locale: string): string {
  if (value && typeof value === "object") {
    const map = value as Record<string, string>;
    return map[locale] ?? map.en ?? "";
  }
  return value ? String(value) : "";
}

const COPY = {
  en: {
    eyebrow: "The blend lab / 01",
    title: ["Build your", "own masala."],
    sub: "Every jar of masala on a supermarket shelf was blended to suit a spreadsheet. Yours should suit your kitchen. Pick three of our spices and we will grind them together, in equal parts, the week you order.",
    note: "Ground to order. Sealed the same day. 300 g.",
    browse: "Or browse all eight",
    steps: [
      { k: "01", t: "You pick", d: "Three spices from the eight we stone-grind." },
      { k: "02", t: "We grind", d: "Together, in equal parts, in a twelve-kilo batch." },
      { k: "03", t: "It ships", d: "Sealed within 48 hours, straight from Karachi." },
    ],
  },
  ur: {
    eyebrow: "امتزاج لیب / 01",
    title: ["اپنا مصالحہ", "خود بنائیں۔"],
    sub: "بازار کی ہر بوتل کسی حساب سے بنی ہوتی ہے، آپ کے باورچی خانے کے لیے نہیں۔ ہمارے آٹھ مصالحوں میں سے تین چنیں — ہم اُنہیں برابر حصوں میں ملا کر اُسی ہفتے پیسیں گے۔",
    note: "آرڈر پر پیسا۔ اسی دن سیل۔ 300 گرام۔",
    browse: "یا آٹھوں مصالحے دیکھیں",
    steps: [
      { k: "01", t: "آپ چنیں", d: "آٹھ پتھر پر پسنے والے مصالحوں میں سے تین۔" },
      { k: "02", t: "ہم پیسیں", d: "ایک ساتھ، برابر حصوں میں، بارہ کلو کے بیچ میں۔" },
      { k: "03", t: "روانہ", d: "48 گھنٹوں میں سیل ہو کر کراچی سے روانہ۔" },
    ],
  },
} as const;

export default async function MasalaPage() {
  const [locale, products] = await Promise.all([
    getLocale(),
    getActiveProducts(),
  ]);
  const isUr = locale === "ur";
  const copy = COPY[isUr ? "ur" : "en"];

  const items: BlendItem[] = products.map((product) => ({
    slug: product.slug,
    name: localized(product.name, locale),
    image: product.images[0] ?? "/products/irza-collection.png",
    price: product.price,
    note: product.tagline ? localized(product.tagline, locale) : null,
  }));

  return (
    <div className="pb-8">
      {/* ---- intro ---- */}
      <section className="border-b border-border bg-surface-2/40">
        <div className="mx-auto max-w-[1440px] px-4 pt-10 pb-9 sm:px-6 lg:pt-14">
          <p className="flex items-center gap-2.5 font-riot-mono text-[10.5px] tracking-[0.2em] text-fg-muted uppercase">
            <span className="h-px w-6 bg-gold" aria-hidden />
            {copy.eyebrow}
          </p>

          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
            <h1 className="heading-riot heading-page">
              {copy.title[0]}
              <br />
              <span className="text-brand">{copy.title[1]}</span>
            </h1>
            <p className="max-w-[54ch] font-riot-mono text-[13px] leading-[1.8] text-fg-muted">
              {copy.sub}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="font-riot-mono text-[10px] tracking-[0.14em] text-fg-subtle uppercase">
              {copy.note}
            </p>
            <Link
              href={`/${locale}/shop`}
              className="arrow-link inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-fg"
            >
              <span className="link-sweep">{copy.browse}</span>
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ---- the lab ---- */}
      <section className="section-y mx-auto max-w-[1440px] px-4 sm:px-6">
        <BlendLab
          items={items}
          locale={locale}
          whatsappNumber={WHATSAPP_NUMBER}
        />
      </section>

      {/* ---- how it works ---- */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
          {copy.steps.map((step) => (
            <div key={step.k} className="flex gap-4">
              <span className="font-riot-mono text-[10px] tracking-[0.16em] text-gold tabular-nums">
                {step.k}
              </span>
              <div>
                <p className="heading-riot text-xl">{step.t}</p>
                <p className="mt-1.5 max-w-[32ch] font-riot-mono text-[11.5px] leading-[1.7] text-fg-muted">
                  {step.d}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
