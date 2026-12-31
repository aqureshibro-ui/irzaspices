import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: `${dict.nav.why} — IRZA Spices`,
    description: dict.sections.whySub,
    path: `/${locale}/why`,
    locale,
  });
}

const REASONS = [
  {
    n: "01",
    en: ["100% natural", "No fillers, no colour, no preservatives — not even the ones that are legal."],
    ur: ["100% قدرتی", "نو ایڈیٹوز، نہ رنگ، نہ محفوظ کنندگی — قانونی والے بھی نہیں۔"],
  },
  {
    n: "02",
    en: ["Small-batch ground", "Ground in lots we can taste ourselves. If a batch is off, it never ships."],
    ur: ["چھوٹے پیمانے پر پسے", "اتنے بیچ جہن ہم خود چکھ سکیں۔ بیچ خراب ہو تو کبھی نہیں بھیجا جاتا۔"],
  },
  {
    n: "03",
    en: ["Sourced by name", "Black pepper from Malabar, cumin from Sindh, chilli from Kashmir — we know the farms."],
    ur: ["نام سے ماخذ", "کالی مرچ ملابار سے، زیرا سندھ سے، مرچ کشمیر سے — ہم کھیت جانتے ہے۔"],
  },
  {
    n: "04",
    en: ["Sealed fresh", "Nitrogen-flushed pouches keep the aroma in until you open it at your kitchen."],
    ur: ["تازہ بند", "نائٹروجن بھری پیشٹیں خوشبو کو آپ کے باورچی خانے تک محفوظ رکھتی ہے۔"],
  },
  {
    n: "05",
    en: ["Fair price, COD", "Free delivery over Rs. 3,000 and cash on delivery — no prepayment games."],
    ur: ["مناسب قیمت، آن ڈیلیویری", "3,000 روپے سے مفت ڈلیوری اور آن ڈیلیویری ادائیگی — کوئی پیشگی ایڈا نہیں۔"],
  },
  {
    n: "06",
    en: ["7-day guarantee", "Not happy with the aroma? Message us and we'll make it right."],
    ur: ["7 دن کی ضمانت", "خوشبو پسند نہیں آئی؟ پیغام بھیجیں، ہم درست کریں گے۔"],
  },
];

export default async function WhyPage() {
  const dict = await getDictionary();
  const locale = await getLocale();
  const t = (en: string, ur: string) => (locale === "ur" ? ur : en);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {dict.nav.why}
          </p>
          <h1 className="heading-riot heading-page">
            {t("Why IRZA.", "ایآر زے کیوں۔")}
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-fg-muted">
            {t(
              "Most spice brands ask you to trust the label. We'd rather show you the kitchen.",
              "زیادہ تر مصالحہ برانڈ لیبل پر بھروسہ مانگتے ہے۔ ہم آپ کو باورچی خانا دکھانا پسند کریں گے۔"
            )}
          </p>
        </div>
      </div>

      <div
        className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {REASONS.map((r) => (
          <div
            key={r.n}
            className="group rounded-3xl border border-border bg-surface p-7 transition-colors duration-300 hover:border-brand"
          >
            <span className="font-mono text-[11px] tracking-[0.22em] text-gold">
              {r.n}
            </span>
            <h2 className="mt-2 heading-riot text-2xl group-hover:text-brand sm:text-3xl">
              {t(r.en[0], r.ur[0])}
            </h2>
            <p className="mt-3 leading-relaxed text-fg-muted">
              {t(r.en[1], r.ur[1])}
            </p>
          </div>
        ))}
      </div>

      {/* Photograph — the shelf itself */}
      <Reveal className="group relative mt-14 aspect-[16/10] overflow-hidden rounded-3xl bg-surface-2 sm:mt-20 sm:aspect-[2/1]">
        <Image
          src="/photos/spice-bowls.jpg"
          alt={t(
            "Rows of turmeric, chilli, cumin and coriander powders in black bowls",
            "کالی پیالیوں میں ہلدی، مرچ، زیرہ اور دھنیا کے پاؤڈر قطاروں میں"
          )}
          fill
          sizes="100vw"
          className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
        <p className="absolute inset-x-5 bottom-4 z-10 font-mono text-[10px] tracking-[0.28em] text-white/85 uppercase sm:inset-x-7 sm:bottom-6">
          {t("What a clean label looks like", "صاف لیبل ایسا دکھتا ہے")}
        </p>
      </Reveal>

      <section className="mt-20 border-t border-border pt-12 sm:mt-28">
        <SectionHeading
          eyebrow="PURITY TEST"
          title={t("How to test any spice — including ours", "کوئی بھی مصالحہ پرکھنے کا طریقہ — ہمارا بھی")}
          sub={t(
            "Three checks you can do at your own counter.",
            "تین پرکھیں جو آپ اپنی میز پر کر سکتے ہے۔"
          )}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              t: { en: "The water test", ur: "پانی کی پرکھ" },
              d: {
                en: "Drop a spoon of chilli or turmeric in a glass of water. Artificial colour bleeds fast and bright; real spice sinks and tints slowly.",
                ur: "گلاس پانی میں مرچ یا ہلدی کا چمچ ڈالیں۔ مصنوعی رنگ فوری اور تیزی سے پھیلتا ہے؛ اصل مصالحہ غرق ہو کر آہستہ رنگ دیتا ہے۔",
              },
            },
            {
              t: { en: "The aroma test", ur: "خوشبو کی پرکھ" },
              d: {
                en: "Rub a little between your palms. Real cumin and coriander wake up immediately — flat, dusty smell means old stock.",
                ur: "ہاتھ کی ریشوں میں مسل کر دیکھیں۔ اصل زیرا اور دھنیا فوری جاگتا ہے — بے سر خوشبو پرانا مال ہے۔",
              },
            },
            {
              t: { en: "The label test", ur: "لیبل کی پرکھ" },
              d: {
                en: "Turn the pouch over. If the ingredient list is longer than one line, put it back.",
                ur: "پیشٹ پلٹیں۔ اجزاء کی فہرست ایک سے زیادہ لکھی ہو تو واپس رکھ دیں۔",
              },
            },
          ].map((c) => (
            <div key={c.t.en} className="rounded-3xl bg-brand-soft p-7">
              <h3 className="heading-riot text-xl">{t(c.t.en, c.t.ur)}</h3>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                {t(c.d.en, c.d.ur)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-20 flex flex-col items-center gap-4 rounded-3xl bg-brand px-6 py-14 text-center text-brand-fg sm:mt-28">
        <h2 className="max-w-2xl heading-riot text-[clamp(2rem,3.8vw,2.9rem)]">
          {t("Believe it after the first spoonful.", "پہلے چمچے کے بعد یقین آئے گا۔")}
        </h2>
        <Link
          href={`/${locale}/shop`}
          className="mt-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-[#14201a] transition-transform hover:scale-[1.03]"
        >
          {t("Browse all spices", "تمام مصالحے دیکھیں")}
        </Link>
      </div>
    </div>
  );
}
