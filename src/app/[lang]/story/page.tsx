import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, RevealGrid } from "@/components/motion/reveal";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: `${dict.nav.story} — IRZA Spices`,
    description: dict.sections.storySub,
    path: `/${locale}/story`,
    locale,
    image: "/photos/spice-bowls.jpg",
  });
}

const MILESTONES = [
  { year: "2019", en: "Three recipes, one kitchen. IRZA begins as a family table business in Karachi.", ur: "تین ترکیبات، ایک باورچی خانا۔ ایآر زے کراچی میں خاندانی میز کے کاروبار کے طور پر شروع ہوتا ہے۔" },
  { year: "2021", en: "First local deliveries. Word travels faster than we can grind.", ur: "پہلی مقامی ڈلیوریز۔ لفٹ پھیلنے کی رفتار پسینے سے تیز نکلی۔" },
  { year: "2023", en: "Small-batch grinding room and our first commercial pouch line.", ur: "چھوٹے پیمانے پر پیسائے کا کمرہ اور پہلی کمرشل پیشٹ لائن۔" },
  { year: "2026", en: "8 spices, 250g pouches, and a growing table across Pakistan.", ur: "8 مصالحے، 250 گرام کی پیشٹیں، اور پاکستان بھر میں بڑھتی ہوئی میز۔" },
];

const PROMISES = [
  { t: { en: "Hand-sorted", ur: "ہاتھ سے چنے ہوئے" }, d: { en: "Every batch is picked over by hand before it ever meets a grinder.", ur: "ہر بیچ پسینے سے پہلے ہاتھ سے چنا جاتا ہے۔" } },
  { t: { en: "Stone-ground slow", ur: "پتھر پر آہستہ پسے" }, d: { en: "Low heat keeps the oils in the seed where they belong.", ur: "کم حرارت تیلوں کو بیج میں رہنے دیتی ہے۔" } },
  { t: { en: "Nothing added", ur: "کچھ نہیں ملایا" }, d: { en: "No fillers, no colour, no preservatives. Ever. Read the pouch.", ur: "نو ایڈیٹوز، نہ رنگ، نہ محفوظ کنندگی۔ کبھی نہیں۔ پیشٹ پڑھیں۔" } },
];

export default async function StoryPage() {
  const dict = await getDictionary();
  const locale = await getLocale();
  const t = (en: string, ur: string) => (locale === "ur" ? ur : en);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero */}
      <div className="max-w-3xl">
        <Reveal>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {dict.nav.story}
          </p>
          <h1 className="heading-riot heading-page">
            {t("From a family kitchen in Karachi to your table.", "کراچی کے ایک خاندانی باورچی خانے سے آپ کی میز تک۔")}
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-fg-muted">
            {t(
              "IRZA means something worth keeping. That's the standard we hold every handful of spice to — hand-selected, sun-dried where it matters, stone-ground, and sealed with nothing added.",
              "ایآر زے کا مطلب ہے قابلِ حفظ چیز۔ یہی معیار ہم ہر ملٹ مصالحے پر رکھتے ہے — ہاتھ سے منتخب، جہاً ضروری ہو دھوپ میں خشک، پتھر پر پسے، اور بغیر کچھ ملائے بند۔"
            )}
          </p>
        </Reveal>
      </div>

      {/* Full-bleed photograph */}
      <Reveal className="group relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl bg-surface-2 sm:aspect-[21/9]">
        <Image
          src="/photos/spices-flatlay.jpg"
          alt={t(
            "Whole spices, cinnamon bark, bay leaves and ground powders in metal spoons on a wooden board",
            "سابت مصالحے، دار چینی کی چھال، تیز پات اور پسے ہوئے پاؤڈر لکڑی کے تختے پر دھاتی چمچوں میں"
          )}
          fill
          sizes="100vw"
          priority
          className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" />
        <p className="absolute inset-x-5 bottom-4 z-10 font-mono text-[10px] tracking-[0.28em] text-white/85 uppercase sm:inset-x-7 sm:bottom-6">
          {t("Eight spices · one shelf · Karachi", "آٹھ مصالحے · ایک الماری · کراچی")}
        </p>
        <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      </Reveal>

      {/* Story body */}
      <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="EST. 2019"
            title={t("Our story", "ہماری کہانی")}
            sub={dict.sections.storySub}
          />
        </div>
        <Reveal className="space-y-5 leading-relaxed text-fg-muted">
          <p>
            {t(
              "It started with three recipes — the ones our grandmother refused to let anyone else make. Neighbours asked for jars. Then neighbours of neighbours. IRZA grew the only way a homemade thing should: one order at a time, earned by taste.",
              "یہ تین ترکیبات سے شروع ہوا — وہ جنہیں ہماری دادی کسی اور کو نہیں بنانے دیتی تھیں۔ پڑوسیوں نے شیشے مانگے۔ پھر انہیں کے پڑوسیوں نے۔ ایآر زے ایک ہی طریقے سے بڑھا جیسے گھریلو چیز کو بڑھنا چاہیے: ایک ایک آرڈر، ذائقے سے کمانا۔"
            )}
          </p>
          <p>
            {t(
              "Today we grind in small batches out of Karachi — eight spices, one weight, one promise. We chose pouches over jars so the journey to Lahore, Islamabad or Quetta keeps the aroma sealed. We chose cash on delivery because trust in Pakistan still means paying at your door.",
              "آج ہم کراچی میں چھوٹے بیچز میں پساتے ہے — آٹھ مصالحے، ایک وزن، ایک وعدہ۔ ہم نے شیشے کے بجائے پیشٹیں منتخب کیں تاکہ لاہور، اسلام آباد یا کوئٹہ کا سفر بھی خوشبو کو محفوظ رکھے۔ ہم نے آن ڈیلیویری ادائیگی اس لیے چنی کیونکہ پاکستان میں اعتماد ابھی دروازے پر ادائیگی کا نام ہے۔"
            )}
          </p>
          <p className="heading-riot text-xl text-fg">
            {t(
              "Nothing added. That's the whole recipe.",
              "کچھ نہیں ملایا۔ یہی پوری ترکیب ہے۔"
            )}
          </p>
        </Reveal>
      </div>

      {/* Field notes — how the spice is actually handled */}
      <div className="mt-14 grid gap-6 sm:mt-16 sm:grid-cols-2 lg:gap-8">
        {[
          {
            src: "/photos/stone-ground.jpg",
            n: "01",
            alt: t(
              "Stone mortar and pestle holding freshly ground toasted spice, with whole peppercorns scattered on a wooden board",
              "پتھر کی اوکھلی میں تازہ پسا بھنا ہوا مصالحہ، تختے پر سابت کالی مرچ بکھری ہوئی"
            ),
            cap: t("Stone-ground, never blade-hot", "پتھر پر پسا، بلیڈ کی گرمی نہیں"),
          },
          {
            src: "/photos/sun-dried-chillies.jpg",
            n: "02",
            alt: t(
              "A dense field of sun-dried red chillies filling the frame",
              "دھوپ میں سوکھی لال مرچوں کا گھنا میدان، پورا فریم بھرا ہوا"
            ),
            cap: t("Sun-dried, then picked over by hand", "دھوپ میں خشک، پھر ہاتھ سے چنی ہوئی"),
          },
        ].map((photo) => (
          <Reveal key={photo.src}>
            <figure>
              <div className="group relative aspect-4/5 overflow-hidden rounded-3xl bg-surface-2">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 45vw"
                  className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-3 font-mono text-[10px] tracking-[0.22em] text-fg-subtle uppercase">
                <span className="text-gold">{photo.n}</span>
                <span>{photo.cap}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>

      {/* Milestones */}
      <section className="mt-20 border-t border-border pt-12 sm:mt-28">
        <SectionHeading title={t("Milestones", "پڑاو")} />
        <RevealGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
          {MILESTONES.map((m) => (
            <div key={m.year} className="rounded-2xl border border-border bg-surface p-6">
              <p className="heading-riot text-4xl text-gold">{m.year}</p>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                {t(m.en, m.ur)}
              </p>
            </div>
          ))}
        </RevealGrid>
      </section>

      {/* Promises */}
      <section className="mt-20 sm:mt-28">
        <SectionHeading
          title={t("How we keep it", "ہم کیسے رکھتے ہے")}
          sub={t("Three habits that never change, batch after batch.", "تین عادات جو ہر بیچ میں نہیں بدلیں۔")}
        />
        <RevealGrid className="grid gap-6 md:grid-cols-3" stagger={0.08}>
          {PROMISES.map((p, i) => (
            <div key={p.t.en} className="rounded-3xl bg-surface p-7">
              <span className="font-riot-display text-2xl text-gold">
                0{i + 1}
              </span>
              <h3 className="mt-3 heading-riot text-xl">{t(p.t.en, p.t.ur)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {t(p.d.en, p.d.ur)}
              </p>
            </div>
          ))}
        </RevealGrid>
      </section>

      {/* CTA */}
      <Reveal className="mt-20 flex flex-col items-center gap-4 rounded-3xl bg-brand px-6 py-14 text-center text-brand-fg sm:mt-28">
        <h2 className="max-w-2xl heading-riot text-[clamp(2rem,3.8vw,2.9rem)]">
          {t("Taste the difference a kitchen makes.", "باورچی خانے کا فرق چکھیں۔")}
        </h2>
        <Link
          href={`/${locale}/shop`}
          className="mt-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-[#14201a] transition-transform hover:scale-[1.03]"
        >
          {t("Shop the range", "محدودہ خریدیں")}
        </Link>
      </Reveal>
    </div>
  );
}
