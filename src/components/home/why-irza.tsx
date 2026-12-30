"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

/**
 * Blueprint 01–06 — the purity story, panel by panel.
 *
 * Apocalypse-style numbered panels: a sticky index counter on the left
 * tracks the panel in view, while each row alternates copy and a plate.
 * The counter is decorative; every panel is fully readable without JS.
 */

type PurityPanel = {
  icon: keyof typeof ICON_PATHS;
  en: string;
  ur: string;
  sub: string;
  subUr: string;
  benefit: string;
  benefitUr: string;
  image: string;
};

const PROMISES: PurityPanel[] = [
  {
    icon: "leaf",
    en: "Purity",
    ur: "خالص پن",
    sub: "No fillers, no colour, no preservatives — not even the legal ones.",
    subUr: "نہ ملاوٹ، نہ رنگ، نہ محفوظ کن — قانونی والے بھی نہیں۔",
    benefit: "Every gram is spice. Nothing else.",
    benefitUr: "ہر گرام مصالحہ ہے۔ کچھ اور نہیں۔",
    image: "/products/turmeric-powder-studio.jpg",
  },
  {
    icon: "hand",
    en: "Sourced direct",
    ur: "سیدھا کاشتکار سے",
    sub: "Bought at harvest from growers we know by name in Sindh and Punjab.",
    subUr: "سندھ اور پنجاب کے اُن کاشتکاروں سے خریدتے ہیں جنہیں ہم نام سے جانتے ہیں۔",
    benefit: "A named farm, not an anonymous sack.",
    benefitUr: "نام والا کھیت، گم نام بوری نہیں۔",
    image: "/products/coriander-powder-studio.jpg",
  },
  {
    icon: "sun",
    en: "Sun-dried",
    ur: "دھوپ میں خشک",
    sub: "Five to seven days on open jute, turned by hand every morning.",
    subUr: "پانچ سے سات دن کھلی جوت پر، ہر صبح ہاتھ سے پلٹتے ہوئے۔",
    benefit: "Aroma locked in, not baked out.",
    benefitUr: "خوشبو قید، جلائی نہیں گئی۔",
    image: "/products/red-chilli-powder-macro.jpg",
  },
  {
    icon: "stone",
    en: "Stone-ground",
    ur: "پتھر پر پیسا",
    sub: "Low-heat grinding in twelve-kilo lots keeps the volatile oils alive.",
    subUr: "بارہ کلو کے بیچوں میں کم گرمی پر پیسنا تیلوں کو زندہ رکھتا ہے۔",
    benefit: "A smaller pinch flavours more.",
    benefitUr: "تھوڑی سی چٹکی زیادہ ذائقہ دیتی ہے۔",
    image: "/products/cumin-powder-studio.jpg",
  },
  {
    icon: "flask",
    en: "Lab-tested",
    ur: "لیب ٹیسٹ",
    sub: "Every lot is checked for curcumin, moisture and adulterants before packing.",
    subUr: "پیکنگ سے پہلے ہر بیچ کرکیومن، نمی اور ملاوٹ کے لیے جانچا جاتا ہے۔",
    benefit: "The numbers are on the pouch.",
    benefitUr: "اعداد تھیلی پر لکھے ہوتے ہیں۔",
    image: "/products/garam-masala-macro.jpg",
  },
  {
    icon: "home",
    en: "Family recipe",
    ur: "خاندانی ترکیب",
    sub: "One Karachi kitchen since 2019, grinding to the week's orders.",
    subUr: "2019 سے ایک کراچی کا کچن، ہفتے کے آرڈر پر پیستا ہوا۔",
    benefit: "One family's name on every pouch.",
    benefitUr: "ہر پیکٹ پر ایک گھرانے کا نام۔",
    image: "/products/irza-collection.png",
  },
];

const ICON_PATHS = {
  leaf: "M12 3C7 3 4 6.5 4 11c0 2.8 1.7 5.2 4.2 6.4L12 21l3.8-3.6C18.3 16.2 20 13.8 20 11c0-4.5-3-8-8-8Zm0 3.5c2.8 0 5 2.2 5 5 0 1.5-.7 2.8-1.8 3.6L12 17l-3.2-1.9C7.7 14.3 7 13 7 11.5c0-2.8 2.2-5 5-5Z",
  sun: "M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0-5v2m0 18v2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M2 12h2m18 0h-2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  stone: "M4 18c0-4 3-7 7-7h2c3 0 6 2.5 7 7H4Zm5-10a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z",
  hand: "M8 12V6.5a1.5 1.5 0 0 1 3 0V12m0-1.5v-5a1.5 1.5 0 0 1 3 0V12m0-.5v-3a1.5 1.5 0 0 1 3 0V15c0 3.5-2.5 6-6 6s-6-2.5-6-6v-3a1.5 1.5 0 0 1 3 0",
  flask: "M9 3h6M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3M7.5 15h9",
  home: "M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8.5Z",
} as const;

export function WhyIrza({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const nodes = refs.current.filter((node): node is HTMLLIElement => node !== null);
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = nodes.indexOf(entry.target as HTMLLIElement);
          if (index >= 0) setActive(index);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="why" className="border-b border-border bg-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow="01 — 06"
          title={dict.sections.why}
          sub={dict.sections.whySub}
          action={
            <p className="text-xs tracking-[0.24em] text-fg-subtle uppercase tabular-nums">
              {locale === "ur" ? "چھ وعدے · ایک پیکٹ" : "Six promises · one pouch"}
            </p>
          }
        />

        <div className="grid gap-10 lg:grid-cols-[13rem_1fr] lg:gap-16">
          {/* Sticky index counter */}
          <aside aria-hidden className="hidden lg:block">
            <div className="sticky top-28">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-[6.5rem] leading-[0.8] font-medium text-gold tabular-nums">
                  {String(active + 1).padStart(2, "0")}
                </span>
                <span className="pb-2 text-xs tracking-[0.2em] text-fg-subtle">
                  / 06
                </span>
              </div>

              <ul className="mt-8 space-y-3">
                {PROMISES.map((promise, i) => (
                  <li
                    key={promise.en}
                    className={
                      i === active
                        ? "flex items-center gap-3 text-xs font-semibold text-fg"
                        : "flex items-center gap-3 text-xs text-fg-subtle"
                    }
                  >
                    <span
                      className={
                        i === active
                          ? "h-px w-6 bg-gold transition-all duration-500"
                          : "h-px w-3 bg-border-strong transition-all duration-500"
                      }
                    />
                    {locale === "ur" ? promise.ur : promise.en}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Panels */}
          <ol className="border-t border-border">
            {PROMISES.map((promise, i) => {
              const imageFirst = i % 2 === 1;

              return (
                <li
                  key={promise.en}
                  ref={(node) => {
                    refs.current[i] = node;
                  }}
                  className="group border-b border-border py-9 sm:py-12"
                >
                  <Reveal
                    y={20}
                    className="grid items-center gap-6 sm:grid-cols-[1fr_13rem] sm:gap-10"
                  >
                    <div className={imageFirst ? "sm:order-2" : undefined}>
                      <div className="flex items-center gap-4">
                        <span className="font-display text-sm font-semibold tracking-[0.2em] text-gold tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="h-px w-8 bg-border-strong" aria-hidden />
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-gold group-hover:text-[#14201a]"
                          aria-hidden
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                          >
                            <path d={ICON_PATHS[promise.icon]} />
                          </svg>
                        </span>
                      </div>

                      <h3 className="mt-5 heading-riot text-2xl sm:text-3xl">
                        {locale === "ur" ? promise.ur : promise.en}
                      </h3>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-fg-muted">
                        {locale === "ur" ? promise.subUr : promise.sub}
                      </p>
                      <p className="mt-5 flex items-start gap-2 text-sm font-semibold">
                        <svg
                          viewBox="0 0 24 24"
                          className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden
                        >
                          <path d="m4 12.5 5 5L20 6.5" />
                        </svg>
                        {locale === "ur" ? promise.benefitUr : promise.benefit}
                      </p>
                    </div>

                    <div
                      className={
                        imageFirst ? "sm:order-1" : undefined
                      }
                    >
                      <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-white ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10">
                        <Image
                          src={promise.image}
                          alt={locale === "ur" ? promise.ur : promise.en}
                          fill
                          sizes="(max-width: 640px) 100vw, 13rem"
                          className="object-contain p-5 transition-transform duration-700 ease-out-expo group-hover:scale-105"
                        />
                        <span className="grain pointer-events-none absolute inset-0" aria-hidden />
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
