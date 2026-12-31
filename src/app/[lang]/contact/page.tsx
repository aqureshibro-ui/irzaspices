import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { whatsappLink, formatPrice } from "@/lib/utils";
import { CONTACT_EMAIL, CONTACT_PHONE_HREF, WHATSAPP_NUMBER } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: `${dict.nav.contact} — IRZA Spices`,
    description: dict.footer.claim,
    path: `/${locale}/contact`,
    locale,
  });
}

const CHANNELS = [
  {
    en: { label: "WhatsApp orders", value: "Fastest — replies within the hour", href: "wa" },
    ur: { label: "واٹس ایپ آرڈر", value: "سب سے تیز — ایک گھنٹے میں جواب", href: "wa" },
  },
  {
    en: { label: "Call us", value: "Mon–Sat, 10am–8pm PKT", href: CONTACT_PHONE_HREF },
    ur: { label: "کال کریں", value: "پیر–ہفتہ، صبح 10 سے رات 8", href: CONTACT_PHONE_HREF },
  },
  {
    en: { label: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    ur: { label: "ای میل", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  },
];

export default async function ContactPage() {
  const dict = await getDictionary();
  const locale = await getLocale();
  const t = (en: string, ur: string) => (locale === "ur" ? ur : en);
  const wa = whatsappLink(
    WHATSAPP_NUMBER,
    t("Assalam-o-Alaikum IRZA!", "السلام علیکم ایآر زے!")
  );
  // Hide channels that have no real destination configured.
  const channels = CHANNELS.map((c) => ({
    ...c,
    href: c.en.href === "wa" ? wa : c.en.href,
  })).filter((c) => Boolean(c.href));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
      <div className="max-w-3xl">
        <Reveal>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {dict.nav.contact}
          </p>
          <h1 className="heading-riot heading-page">
            {t("Talk to the kitchen.", "باورچی خانے سے بات کریں۔")}
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-fg-muted">
            {t(
              "Orders, wholesale, or a question about a batch — we answer ourselves.",
              "آرڈر، ہول سیل، یا کسی بیچ کے بارے میں سوال — ہم خود جواب دیتے ہے۔"
            )}
          </p>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        {/* Channels */}
        <Reveal className="space-y-5">
          {channels.map((c) => {
            const href = c.href;
            return (
              <a
                key={c.en.label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-brand"
              >
                <div>
                  <p className="font-semibold">{t(c.en.label, c.ur.label)}</p>
                  <p className="mt-0.5 text-sm text-fg-muted">
                    {t(c.en.value, c.ur.value)}
                  </p>
                </div>
                <span className="text-gold" aria-hidden>
                  →
                </span>
              </a>
            );
          })}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="font-semibold">{t("Studio", "اسٹوڈیو")}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-fg-muted">
              {t(
                "IRZA Trading Company\nClifton, Karachi 75600\nSindh, Pakistan",
                "ایآر زے ٹریڈنگ کمپنی\nکلیفٹن، کراچی 75600\nسندھ، پاکستان"
              ).replace(/\n/g, ", ")}
            </p>
          </div>
        </Reveal>

        {/* FAQ */}
        <div>
          <SectionHeading
            eyebrow="FAQ"
            title={t("Before you ask", "پوچھنے سے پہلے")}
          />
          <Reveal className="mt-8 divide-y divide-border border-y border-border">
            {[
              {
                q: { en: "Where do you deliver?", ur: "آپ کہاں ڈلیور کرتے ہے؟" },
                a: {
                  en: "All of Pakistan. Free delivery on orders over Rs. 3,000, otherwise Rs. 250.",
                  ur: "پورا پاکستان۔ 3,000 روپے سے اوپر مفت ڈلیوری، ورنہ 250 روپے۔",
                },
              },
              {
                q: { en: "Is cash on delivery available?", ur: "آن ڈیلیویری ادائیگی دستیاب ہے؟" },
                a: {
                  en: "Yes — pay the rider when your pouches arrive. No prepayment needed.",
                  ur: "ہاں — پیشٹیں پہنچنے پر رائدر کو ادائیگی کریں۔ کوئی پیشگی ضروری نہیں۔",
                },
              },
              {
                q: { en: "How long does an order take?", ur: "آرڈر میں کتنا وقت لگتا ہے؟" },
                a: {
                  en: "Dispatched within 1–2 working days from Karachi; 2–4 days for most cities.",
                  ur: "کراچی سے 1–2 کاروباری دنوں میں بھیجا جاتا ہے؛ زیادہ تر شہروں میں 2–4 دن۔",
                },
              },
              {
                q: { en: "Can I return a pouch?", ur: "کیا میں پیشٹ واپس کر سکتا ہوں؟" },
                a: {
                  en: "Unopened pouches can be returned within 7 days. If the aroma disappoints, message us — we make it right.",
                  ur: "بغیر کھلی پیشٹیں 7 دنوں میں واپس ہو سکتی ہے۔ خوشبو پسند نہ آئی تو پیغام بھیجیں — ہم درست کرتے ہے۔",
                },
              },
              {
                q: { en: "Do you take wholesale orders?", ur: "کیا آپ ہول سیل آرڈر لیتے ہے؟" },
                a: {
                  en: "Yes — from 24 pouches for retailers to container loads for export. See Wholesale.",
                  ur: "ہاں — ریٹیلرز کے لیے 24 پیشٹ سے لے کر برآمد کے لیے کنٹینر تک۔ ہول سیل دیکھیں۔",
                },
              },
            ].map((faq) => (
              <details key={faq.q.en} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium marker:hidden">
                  {t(faq.q.en, faq.q.ur)}
                  <span
                    className="text-gold transition-transform group-open:rotate-45"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-fg-muted">
                  {t(faq.a.en, faq.a.ur)}
                </p>
              </details>
            ))}
          </Reveal>
        </div>
      </div>

      <Reveal className="mt-24 flex flex-col items-center gap-4 rounded-3xl bg-brand px-6 py-14 text-center text-brand-fg sm:mt-32">
        <h2 className="max-w-2xl heading-riot text-[clamp(2rem,3.8vw,2.9rem)]">
          {t("The fastest way to reach us", "ہم تک پہنچنے کا سب تیز طریقہ")}
        </h2>
        <p className="text-brand-fg/80">
          {t(
            `Orders over ${formatPrice(3000)} ship free.`,
            `${formatPrice(3000)} سے اوپر آرڈر مفت ڈلیور ہوتے ہے۔`
          )}
        </p>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-[#14201a] transition-transform hover:scale-[1.03]"
        >
          {t("Open WhatsApp", "واٹس ایپ کھولیں")}
        </a>
      </Reveal>
    </div>
  );
}
