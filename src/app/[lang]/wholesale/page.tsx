import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, RevealGrid } from "@/components/motion/reveal";
import { whatsappLink } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: `${dict.nav.wholesale} — IRZA Spices`,
    description: dict.sections.wholesaleSub,
    path: `/${locale}/wholesale`,
    locale,
  });
}

const TIERS = [
  {
    en: { name: "Retailer", moq: "From 24 pouches", margin: "Up to 25% margin" },
    ur: { name: "ریٹیلر", moq: "24 پیشٹ سے", margin: "25% تک منافع" },
    detail: {
      en: "Shops, kiryana stores and small vendors. Stock the full 8-SKU range.",
      ur: "دکانیں، کریانہ اور چھوٹے ویپرز۔ مکمل 8 ایسکیو رینج اسٹاک کریں۔",
    },
  },
  {
    en: { name: "Distributor", moq: "From 200 pouches", margin: "Up to 35% margin" },
    ur: { name: "ڈسٹریبیوٹر", moq: "200 پیشٹ سے", margin: "35% تک منافع" },
    detail: {
      en: "City or regional coverage. Exclusive territory available for serious partners.",
      ur: "شہر یا علاقائی کوریج۔ سنجیدہ پارٹنرز کے لیے انفرادی علاقہ دستیاب۔",
    },
  },
  {
    en: { name: "Export", moq: "Container load", margin: "Custom pricing" },
    ur: { name: "برآمد", moq: "کنٹینر لیڈ", margin: "حسبِ مناسب قیمت" },
    detail: {
      en: "UK, USA and UAE lanes with full documentation and private-label options.",
      ur: "برطانیہ، امریکہ اور امارات کے راستے مکمل دستاویزات اور پرائیویٹ لیبل کے اختیارات کے ساتھ۔",
    },
  },
];

const STEPS = [
  { en: ["Tell us your volume", "A short message with the SKUs and quantities you need."], ur: ["ہمیں اپنا حجم بتائیں", "جو ایسکیو اور مقدار چاہیے اس کا مختصر پیغام۔"] },
  { en: ["We quote in 24h", "Price list, lead time and shipping options on WhatsApp."], ur: ["24 گھنٹے میں قیمت", "قیمت، وقت اور شپنگ کے اختیارات واٹس ایپ پر۔"] },
  { en: ["First trial order", "Small enough to test, priced to make sense."], ur: ["پہلی جانچ آرڈر", "جانچنے کے لیے کافی، مناسب قیمت پر۔"] },
];

export default async function WholesalePage() {
  const dict = await getDictionary();
  const locale = await getLocale();
  const t = (en: string, ur: string) => (locale === "ur" ? ur : en);
  const wa = whatsappLink(
    WHATSAPP_NUMBER,
    t(
      "Assalam-o-Alaikum IRZA! I'd like to discuss wholesale / distribution.",
      "السلام علیکم ایآر زے! میں ہول سیل / ڈسٹریبیوشن پر بات کرنا چاہتا/چاہتی ہوں۔"
    )
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <Reveal>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {dict.nav.wholesale}
          </p>
          <h1 className="heading-riot heading-page">
            {t("Stock IRZA. Sell trust.", "ایآر زے رکھیں۔ اعتماد بیچیں۔")}
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-fg-muted">
            {t(
              "From a single kirana shelf to a full container — the same small-batch quality, priced for partners.",
              "ایک کریانہ کی شیف سے لے کر پورے کنٹینر تک — وہی چھوٹے پیمانے کا معیار، پارٹنرز کے لیے قیمت۔"
            )}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-brand-fg transition-transform hover:scale-[1.03]"
              >
                {t("Request price list", "قیمت کی فہرست طلب کریں")}
              </a>
            ) : null}
            <Link
              href={`/${locale}/contact`}
              className="rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
            >
              {t("Talk to us", "ہم سے بات کریں")}
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Tiers */}
      <RevealGrid className="mt-14 grid gap-5 md:grid-cols-3" stagger={0.08}>
        {TIERS.map((tier, i) => (
          <div
            key={tier.en.name}
            className={`flex flex-col rounded-3xl border p-7 ${
              i === 1
                ? "border-brand bg-brand-soft"
                : "border-border bg-surface"
            }`}
          >
            <span className="font-riot-mono text-[9px] font-semibold tracking-[0.22em] text-gold uppercase">
              0{i + 1}
            </span>
            <h2 className="mt-3 heading-riot text-2xl sm:text-3xl">
              {t(tier.en.name, tier.ur.name)}
            </h2>
            <p className="mt-1 text-sm font-semibold text-brand">
              {t(tier.en.moq, tier.ur.moq)}
            </p>
            <p className="text-sm text-fg-muted">{t(tier.en.margin, tier.ur.margin)}</p>
            <p className="mt-4 text-sm leading-relaxed text-fg-muted">
              {t(tier.detail.en, tier.detail.ur)}
            </p>
          </div>
        ))}
      </RevealGrid>

      {/* How it works */}
      <section className="mt-20 border-t border-border pt-12 sm:mt-28">
        <SectionHeading
          title={t("How it works", "طریکۂ کار")}
          sub={t("Three steps, no paperwork maze.", "تین قدم، کوئی دفتری الجھن نہیں۔")}
        />
        <RevealGrid className="grid gap-6 md:grid-cols-3" stagger={0.08}>
          {STEPS.map((s, i) => (
            <div key={s.en[0]} className="rounded-3xl bg-surface p-7">
              <p className="font-riot-display text-3xl text-gold">
                {i + 1}
              </p>
              <h3 className="mt-3 heading-riot text-xl">
                {t(s.en[0], s.ur[0])}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {t(s.en[1], s.ur[1])}
              </p>
            </div>
          ))}
        </RevealGrid>
      </section>

      <Reveal className="mt-20 flex flex-col items-center gap-4 rounded-3xl bg-brand px-6 py-14 text-center text-brand-fg sm:mt-28">
        <h2 className="max-w-2xl heading-riot text-[clamp(2rem,3.8vw,2.9rem)]">
          {t("Ready when you are.", "آپ تیار ہوں تو ہم بھی۔")}
        </h2>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-[#14201a] transition-transform hover:scale-[1.03]"
        >
          {t("WhatsApp our wholesale team", "ہول سیل ٹیم کو واٹس ایپ کریں")}
        </a>
      </Reveal>
    </div>
  );
}
