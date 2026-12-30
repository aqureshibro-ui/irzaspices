"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { pick, type Bilingual } from "@/lib/content/landing";
import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Featured chapter — one spice, told like a spread.
 *
 * Morpho's "ingredient data" idea: a sticky plate that drifts while the
 * reader moves through origin, lab numbers, and a what's-inside /
 * what's-not split panel. Scroll-scrubbed transforms only.
 */

const FEATURED = {
  name: { en: "Haldi", ur: "ہلدی" },
  title: { en: "The only yellow", ur: "وہ واحد پیلا رنگ" },
  accent: { en: "we will ever sell you.", ur: "جو ہم آپ کو دیں گے۔" },
  body: {
    en: "Turmeric fingers from Punjab, sun-dried whole and ground cold in twelve-kilo lots. Nothing is added to make it brighter — the colour is the root, and it stains your fingers the way real haldi should.",
    ur: "پنجاب کی ہلدی، پوری دھوپ میں خشک کر کے بارہ کلو کے بیچوں میں ٹھنڈی پیسی گئی۔ اسے چمکانے کے لیے کچھ نہیں ملایا جاتا — رنگ جڑ کا ہے، اور یہ آپ کی انگلیوں پر ویسے ہی رنگ چھوڑتا ہے جیسے اصلی ہلدی چھوڑتی ہے۔",
  },
  body2: {
    en: "A spoon of this is worth two of the bright, dusty powder sold by weight in the bazaar.",
    ur: "اس کا ایک چمچ بازار میں وزن سے بکے چمکدار، گرد آلود پاؤڈر کے دو چمچوں کے برابر ہے۔",
  },
  facts: [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Punjab, PK", ur: "پنجاب، پاکستان" } },
    { label: { en: "Curcumin", ur: "کرکیومن" }, value: { en: "3.2% · lab-tested", ur: "3.2% · لیب ٹیسٹ" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Stone, cold", ur: "پتھر، ٹھنڈی" } },
    { label: { en: "Batch", ur: "بیچ" }, value: { en: "12 kg", ur: "12 کلو" } },
  ],
  inside: [
    { en: "Whole turmeric fingers", ur: "پوری ہلدی کی جڑیں" },
    { en: "3.2% curcumin, tested by lot", ur: "3.2% کرکیومن، ہر بیچ کی جانچ" },
    { en: "Ground below body temperature", ur: "جسم کے درجہ حرارت سے کم پر پیسی" },
    { en: "Nitrogen-flushed, sealed in 48h", ur: "48 گھنٹوں میں نائٹروجن کے ساتھ بند" },
  ],
  outside: [
    { en: "Starch or husk", ur: "نشاستہ یا بھوسی" },
    { en: "Artificial colour", ur: "مصنوعی رنگ" },
    { en: "Anti-caking agents", ur: "نمی روکنے والے مرکبات" },
    { en: "Preservatives", ur: "محفوظ کن مرکبات" },
  ],
  cta: { en: "Shop the turmeric", ur: "ہلدی خریدیں" },
  href: "/shop/turmeric-powder",
} satisfies Record<string, unknown>;

export function FeaturedSpice({ locale }: { locale: Locale }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const plateY = useTransform(scrollYProgress, [0, 1], [48, -48]);
  const plateScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.04]);
  const mode: Locale = locale;

  return (
    <section
      ref={sectionRef}
      id="featured"
      aria-labelledby="featured-title"
      className="relative isolate overflow-hidden border-b border-border bg-[#12201a] text-[#fbf6ea]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_20%_0%,rgba(217,154,30,0.22),transparent_62%)]"
      />
      <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-30" aria-hidden />

      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[0.95fr_1fr] lg:gap-20">
        {/* Plate */}
        <m.div
          className="relative lg:sticky lg:top-28 lg:self-start"
          style={reduced ? undefined : { y: plateY, scale: plateScale }}
        >
          <div className="relative overflow-hidden rounded-t-[8rem] rounded-b-3xl border border-[#fbf6ea]/10 bg-[#fbf6ea]/5 shadow-[0_50px_110px_-60px_rgba(0,0,0,0.8)]">
            <div className="relative aspect-4/5">
              <Image
                src="/products/turmeric-powder-studio.jpg"
                alt={pick(FEATURED.name, mode)}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-contain p-10 sm:p-16"
              />
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#12201a]/45 to-transparent"
              />
              <span className="grain absolute inset-0" aria-hidden />
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-3 rounded-t-[7rem] rounded-b-[1.15rem] border border-[var(--gold)]/30"
            />
          </div>

          {/* Swatch card */}
          <div className="absolute -bottom-6 start-5 flex items-center gap-3 rounded-2xl border border-[#fbf6ea]/15 bg-[#0e1a15]/95 px-4 py-3 shadow-lg backdrop-blur sm:start-8">
            <span
              aria-hidden
              className="h-9 w-9 rounded-full bg-[var(--gold)] ring-4 ring-[var(--gold)]/15"
            />
            <div>
              <p className="text-[9px] font-semibold tracking-[0.24em] text-[var(--gold)] uppercase">
                {pick(FEATURED.facts[1].label, mode)}
              </p>
              <p className="text-sm font-medium">3.2%</p>
            </div>
          </div>

          <p
            aria-hidden
            className="absolute -end-2 top-1/2 hidden -translate-y-1/2 rotate-90 text-[9px] font-semibold tracking-[0.4em] text-[#fbf6ea]/70 uppercase lg:block"
          >
            Lot 214 · Ground this week
          </p>
        </m.div>

        {/* Copy */}
        <div className="relative">
          <div className="flex items-center justify-between gap-4 border-b border-[#fbf6ea]/15 pb-5">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[var(--gold)] uppercase">
              Featured chapter
            </p>
            <p className="font-display text-xs tracking-[0.2em] text-[#fbf6ea]/70 tabular-nums">
              03 / 07
            </p>
          </div>

          <h2
            id="featured-title"
            className="mt-7 font-display text-[clamp(2.1rem,4.6vw,3.75rem)] leading-[1.02] font-medium tracking-tight text-balance"
          >
            {pick(FEATURED.title, mode)}{" "}
            <span className="text-[var(--gold)] italic">{pick(FEATURED.accent, mode)}</span>
          </h2>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#fbf6ea]/70 sm:text-base">
            {pick(FEATURED.body, mode)}
          </p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#fbf6ea]/70">
            {pick(FEATURED.body2, mode)}
          </p>

          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[#fbf6ea]/15 py-6 sm:grid-cols-4">
            {FEATURED.facts.map((fact) => (
              <div key={pick(fact.label, "en")}>
                <dt className="text-[9px] tracking-[0.24em] text-[#fbf6ea]/70 uppercase">
                  {pick(fact.label, mode)}
                </dt>
                <dd className="mt-1.5 text-sm font-medium">{pick(fact.value, mode)}</dd>
              </div>
            ))}
          </dl>

          {/* Split panel: inside / not inside */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Panel
              title={{ en: "What's inside", ur: "اندر کیا ہے" }}
              items={FEATURED.inside}
              mode={mode}
              tone="inside"
            />
            <Panel
              title={{ en: "What's not", ur: "کیا نہیں ہے" }}
              items={FEATURED.outside}
              mode={mode}
              tone="outside"
            />
          </div>

          <Link
            href={`/${locale}${FEATURED.href}`}
            className="group mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--gold)] px-7 text-sm font-semibold text-[#14201a] transition-transform duration-300 hover:scale-[1.03]"
          >
            {pick(FEATURED.cta, mode)}
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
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
  );
}

function Panel({
  title,
  items,
  mode,
  tone,
}: {
  title: Bilingual;
  items: Bilingual[];
  mode: Locale;
  tone: "inside" | "outside";
}) {
  const inside = tone === "inside";

  return (
    <div
      className={
        inside
          ? "rounded-2xl border border-[var(--gold)]/35 bg-[var(--gold)]/[0.08] p-6"
          : "rounded-2xl border border-[#fbf6ea]/15 bg-[#0e1a15]/40 p-6"
      }
    >
      <h3 className="text-[10px] font-semibold tracking-[0.26em] text-[#fbf6ea]/70 uppercase">
        {pick(title, mode)}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={pick(item, "en")} className="flex items-start gap-2.5 text-sm">
            <span
              aria-hidden
              className={
                inside
                  ? "mt-1 text-[var(--gold)]"
                  : "mt-1 text-[#fbf6ea]/70"
              }
            >
              {inside ? "✦" : "—"}
            </span>
            <span className={inside ? "text-[#fbf6ea]/70" : "text-[#fbf6ea]/70"}>
              {pick(item, mode)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
