"use client";

import { useRef } from "react";
import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Leaf, Sun, Wheat, Package } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/dictionaries";

const STEPS = [
  {
    icon: Leaf,
    en: { title: "Carefully Selected", body: "Quality whole spices sourced for authentic flavour." },
    ur: { title: "محفوظ انتخاب", body: "حقیقی ذائقے کے لیے معیاری پورے مصالحے." },
  },
  {
    icon: Sun,
    en: { title: "Cleaned & Sun-Dried", body: "Carefully cleaned and naturally dried." },
    ur: { title: "صفائی اور دھوپ خشکی", body: "احتیاط سے صاف اور قدرتی طور پر خشک." },
  },
  {
    icon: Wheat,
    en: { title: "Freshly Ground", body: "Small-batch grinding to preserve aroma and flavour." },
    ur: { title: "تازہ پیسا ہوا", body: "خوشبو اور ذائقہ محفوظ رکھنے کے لیے چھوٹی بیچوں میں پیسنا." },
  },
  {
    icon: Package,
    en: { title: "Packed With Care", body: "Secure packaging to maintain freshness." },
    ur: { title: "احتیاط سے پیک", body: "تازگی برقرار رکھنے کے لیے محفوظ پیکنگ." },
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

export function ProcessTimeline({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 55%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  const isUr = locale === "ur";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#1e4d3b] text-[#fbf6ea]"
      aria-label={dict.sections.process}
    >
      {/* Torn paper edge — section laid on the page, not cut into it */}
      <svg
        aria-hidden
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className="relative z-10 block h-8 w-full text-surface"
      >
        <path
          fill="currentColor"
          d="M0 0h1440v18c-70-22-118 10-196-4s-128-26-214-8-128 30-214 14-132-28-220-10-132 30-216 8-134-26-180-16-70-12-200-10V0z"
        />
      </svg>

      {/* Soft warm glow behind the heading */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_0%,rgba(217,154,30,0.14),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20">
        {/* Desktop: horizontal connected timeline */}
        <div className="relative mt-8 hidden lg:block">
          {/* Gold timeline line — draws left to right on scroll */}
          <div className="pointer-events-none absolute start-0 end-0 top-[46px] h-px bg-[#fbf6ea]/15" />
          <m.div
            aria-hidden
            style={
              reduced
                ? { scaleX: 1, transformOrigin: isUr ? "right" : "left" }
                : { scaleX: lineScale, transformOrigin: isUr ? "right" : "left" }
            }
            className="pointer-events-none absolute start-0 end-0 top-[46px] h-px bg-[#f79100]"
          />

          <ol className="grid grid-cols-4 gap-6">
            {STEPS.map((step, index) => {
              const copy = isUr ? step.ur : step.en;
              const Icon = step.icon;
              return (
                <m.li
                  key={copy.title}
                  initial={reduced ? false : { opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.7, delay: index * 0.15, ease: EASE }}
                  className="relative flex flex-col items-center text-center"
                >
                  {/* Node + icon */}
                  <m.div
                    initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: index * 0.15 + 0.2, ease: EASE }}
                    className="relative z-10 flex h-[92px] w-[92px] items-center justify-center rounded-full border-2 border-[#f79100]/60 bg-[#163a2c] shadow-[0_0_0_6px_rgba(217,154,30,0.08)]"
                  >
                    <Icon
                      size={34}
                      strokeWidth={1.4}
                      className="text-[#7fa89a]"
                      aria-hidden
                    />
                    <span className="absolute -top-3 font-riot-mono text-[10px] tracking-[0.2em] text-[#f79100]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </m.div>

                  <m.h3
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.6, delay: index * 0.15 + 0.3, ease: EASE }}
                    className="mt-6 font-riot-display text-[1.5rem] uppercase leading-[1.05] text-[#fbf6ea]"
                  >
                    {copy.title}
                  </m.h3>

                  <m.p
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.6, delay: index * 0.15 + 0.4, ease: EASE }}
                    className="mt-2.5 max-w-[24ch] font-sans text-[13px] leading-[1.7] text-[#fbf6ea]/75"
                  >
                    {copy.body}
                  </m.p>
                </m.li>
              );
            })}
          </ol>
        </div>

        {/* Mobile: vertical timeline */}
        <ol className="relative mt-12 space-y-10 lg:hidden">
          {/* Vertical gold line */}
          <div className="pointer-events-none absolute start-[26px] top-2 bottom-2 w-px bg-[#fbf6ea]/15" />
          <m.div
            aria-hidden
            initial={reduced ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 1.1, ease: EASE }}
            style={{ transformOrigin: "top" }}
            className="pointer-events-none absolute start-[26px] top-2 bottom-2 w-px bg-[#f79100]"
          />

          {STEPS.map((step, index) => {
            const copy = isUr ? step.ur : step.en;
            const Icon = step.icon;
            return (
              <m.li
                key={copy.title}
                initial={reduced ? false : { opacity: 0, x: isUr ? 24 : -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: index * 0.12, ease: EASE }}
                className="relative flex items-start gap-5 ps-0"
              >
                <m.div
                  initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: index * 0.12 + 0.15, ease: EASE }}
                  className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#f79100]/60 bg-[#163a2c]"
                >
                  <Icon size={22} strokeWidth={1.4} className="text-[#7fa89a]" aria-hidden />
                  <span className="absolute -top-2 -end-2 font-riot-mono text-[9px] tracking-[0.18em] text-[#f79100]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </m.div>

                <div className="min-w-0 flex-1 pt-1">
                  <h3 className="font-riot-display text-[1.35rem] uppercase leading-[1.05] text-[#fbf6ea]">
                    {copy.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-[13px] leading-[1.7] text-[#fbf6ea]/75">
                    {copy.body}
                  </p>
                </div>
              </m.li>
            );
          })}
        </ol>

        {/* Bottom spice image reveal */}
        <m.div
          initial={reduced ? false : { opacity: 0, y: 32, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
          className="relative mx-auto mt-16 max-w-3xl"
        >
          <div className="relative aspect-[16/7] overflow-hidden rounded-[4px] border border-[#fbf6ea]/15 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)]">
            <Image
              src="/photos/spice-bowls.jpg"
              alt={isUr ? "مسالوں کے پیالے" : "Spice bowls"}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1e4d3b]/60 via-transparent to-transparent" />
          </div>
          <p className="mt-4 text-center font-riot-mono text-[10px] tracking-[0.2em] text-[#fbf6ea]/55 uppercase">
            {isUr ? "ہماری کھیتی" : "Grown, dried, ground, packed — by hand"}
          </p>
        </m.div>

        <div className="mt-12 border-t border-[#fbf6ea]/15 pt-6">
          <p className="font-riot-mono text-[9px] tracking-[0.18em] text-[#fbf6ea]/60 uppercase">
            {isUr
              ? "کوئی شارٹ کٹ نہیں · کوئی گمنام سپلائر نہیں"
              : "No shortcuts · No anonymous suppliers"}
          </p>
        </div>
      </div>
    </section>
  );
}
