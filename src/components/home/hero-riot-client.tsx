"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Star } from "lucide-react";
import type { Locale } from "@/lib/i18n/dictionaries";
import { PROOF, reviewCount } from "@/lib/content/proof";
import type { HeroItem } from "./hero-riot";
import "./hero-riot.css";

const COPY = {
  en: {
    chips: [
      { label: "250 g pouch", dot: "#1e4d3b" },
      { label: "Lot-dated", dot: "#f79100" },
      { label: "Ships from Karachi", dot: "#b3392f" },
    ],
    script: "Say goodbye…",
    caps: ["to dull", "spice."],
    body: "Eight spices, hand-picked at harvest and ground cold in twelve-kilo lots the week you order them. A 250 g resealable pouch, lot-dated so you know exactly when it was milled.",
    primary: "Shop the shelf",
    secondary: "Our story",
    rating: PROOF.rating.toFixed(1),
    ratingNote: `${reviewCount()} verified reviews`,
    promises: [
      "250 g resealable pouch",
      "Ground this week, lot-dated",
      "Free delivery over Rs. 3,000",
    ],
    origin: "Stone-ground in Karachi, PK",
    from: "From",
    prev: "Previous spice",
    next: "Next spice",
    scroll: "Scroll",
    seal: "Stone-ground · Karachi · Small batch ·",
    since: "Since 2019",
    view: "View",
  },
  ur: {
    chips: [
      { label: "250 گرام پیکٹ", dot: "#1e4d3b" },
      { label: "بیچ کی تاریخ", dot: "#f79100" },
      { label: "کراچی سے روانہ", dot: "#b3392f" },
    ],
    script: "اب بس…",
    caps: ["بے ذائقہ", "مصالحے کا خاتمہ"],
    body: "آٹھ مصالحے، فصل پر ہاتھ سے چنے اور جس ہفتے آپ آرڈر کریں اُسی ہفتے بارہ کلو کے بیچوں میں ٹھنڈے پیسے گئے۔ 250 گرام کا دوبارہ بند ہونے والا پیکٹ، بیچ کی تاریخ کے ساتھ۔",
    primary: "الماری دیکھیں",
    secondary: "ہماری کہانی",
    rating: PROOF.rating.toFixed(1),
    ratingNote: `${reviewCount()} تصدیق شدہ جائزے`,
    promises: [
      "250 گرام دوبارہ بند پیکٹ",
      "اسی ہفتے پیسا، بیچ کی تاریخ",
      "3,000 روپے سے اوپر مفت ڈلیوری",
    ],
    origin: "کراچی میں پتھر پر پیسا گیا",
    from: "سے",
    prev: "پچھلا مصالحہ",
    next: "اگلا مصالحہ",
    scroll: "الماری تک نیچے",
    seal: "پتھر پر پیسا · کراچی · چھوٹے بیچ ·",
    since: "2019 سے",
    view: "دیکھیں",
  },
} as const;

// Deterministic: the same seeds on server and client, no hydration wobble
const SEEDS = [
  { left: "6%", top: "12%", size: 26, color: "#f79100", r: -18, dur: "8.4s", delay: "0s" },
  { left: "22%", top: "6%", size: 18, color: "#b3392f", r: 24, dur: "10.2s", delay: "0.6s" },
  { left: "41%", top: "4%", size: 14, color: "#8a6a3f", r: 8, dur: "9.1s", delay: "1.4s" },
  { left: "63%", top: "8%", size: 22, color: "#1e4d3b", r: -32, dur: "11.4s", delay: "0.3s" },
  { left: "86%", top: "10%", size: 30, color: "#f79100", r: 40, dur: "9.8s", delay: "1.1s" },
  { left: "94%", top: "38%", size: 16, color: "#4e9a7d", r: -12, dur: "10.6s", delay: "0.9s" },
  { left: "2%", top: "44%", size: 20, color: "#b3392f", r: 30, dur: "8.8s", delay: "1.8s" },
  { left: "88%", top: "66%", size: 24, color: "#8a6a3f", r: -24, dur: "12s", delay: "0.4s" },
  { left: "10%", top: "72%", size: 15, color: "#1e4d3b", r: 16, dur: "9.4s", delay: "1.2s" },
  { left: "16%", top: "90%", size: 26, color: "#f79100", r: -40, dur: "10.8s", delay: "0.2s" },
  { left: "70%", top: "94%", size: 18, color: "#b3392f", r: 22, dur: "11.2s", delay: "1.6s" },
  { left: "78%", top: "80%", size: 13, color: "#4e9a7d", r: -8, dur: "9.6s", delay: "0.7s" },
];

export function HeroRiotClient({ locale, items }: { locale: Locale; items: HeroItem[] }) {
  const copy = COPY[locale];
  const isUr = locale === "ur";
  const [index, setIndex] = useState(0);
  const total = items.length;
  const at = (offset: number) => items[(index + offset + total) % total];
  const focus = at(0);
  const prev = at(-1);
  const next = at(1);

  const scriptFont = isUr ? "font-nastaliq leading-[1.9]" : "font-riot-script";
  const displayFont = isUr ? "font-nastaliq" : "font-riot-display";

  return (
    <section
      className="theme-paper relative overflow-hidden bg-[#fbf6ea] text-[#14201a]"
      aria-label={focus.name}
    >
      {/* Spice seeds in brand colours, drifting behind the copy */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {SEEDS.map((seed) => (
          <span
            key={`${seed.left}-${seed.top}`}
            /* On a phone the section is much taller than its copy, so the
               lower seeds would land on the headline and body: top only */
            className={`riot-seed ${Number.parseFloat(seed.top) >= 30 ? "hidden lg:block" : ""}`}
            style={
              {
                left: seed.left,
                top: seed.top,
                width: seed.size,
                height: Math.round(seed.size * 0.78),
                background: seed.color,
                "--r": `${seed.r}deg`,
                "--dur": seed.dur,
                "--delay": seed.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-[1440px] px-4 pt-8 pb-24 sm:px-6 lg:pt-14 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.47fr)_minmax(0,0.53fr)] lg:gap-8">
          {/* ---- product stage (first on a phone, right on a desktop) ---- */}
          <div className="order-1 lg:order-2">
            <div className="hero-in relative" style={{ "--d": "0.35s" } as React.CSSProperties}>
              {/* Rotating proof seal */}
              <div className="pointer-events-none absolute -top-6 end-1 z-10 hidden lg:block">
                <div className="relative grid h-24 w-24 place-items-center rounded-full border border-[#14201a]/15 bg-[#fbf6ea]/70 backdrop-blur-sm">
                  <svg
                    viewBox="0 0 100 100"
                    className="seal-spin absolute inset-0 h-full w-full text-[#14201a]/70"
                    aria-hidden
                  >
                    <defs>
                      <path
                        id="hero-seal-path"
                        d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
                      />
                    </defs>
                    <text
                      fill="currentColor"
                      className="font-riot-mono"
                      fontSize="7.6"
                      letterSpacing="1.85"
                    >
                      <textPath href="#hero-seal-path">{copy.seal}</textPath>
                    </text>
                  </svg>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#1e4d3b] font-riot-mono text-[9px] leading-tight tracking-[0.08em] text-[#fbf6ea] uppercase">
                    <span className="text-center">
                      100%
                      <br />
                      pure
                    </span>
                  </span>
                </div>
              </div>

              {/* Pedestal */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-2 top-16 bottom-16 hidden rounded-full bg-[radial-gradient(closest-side,rgba(217,154,30,0.14),transparent_72%)] lg:block"
              />

              <div className="relative flex items-end justify-center lg:pl-[4%]">
                {/* Soft contact shadow so the bags sit on the paper */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-[24%] bottom-[3%] h-7 rounded-full bg-[radial-gradient(closest-side,rgba(20,32,26,0.24),transparent_76%)] blur-[7px]"
                />
                {[prev, focus, next].map((item, slot) => {
                  const isFocus = slot === 1;
                  return (
                    <Link
                      key={`${item.slug}-${slot}`}
                      href={`/${locale}/shop/${item.slug}`}
                      aria-hidden={!isFocus}
                      tabIndex={isFocus ? 0 : -1}
                      aria-label={item.name}
                      data-cursor-label={isFocus ? copy.view : undefined}
                      className={`${isFocus ? "" : "riot-swap"} group relative block shrink-0 ${
                        isFocus
                          ? "hero-pack hero-pack--focus z-10 w-[68%] max-w-[320px] lg:w-[47%] lg:max-w-[330px]"
                          : "hero-pack hidden w-[28%] max-w-[215px] lg:block"
                      } ${
                        slot === 0
                          ? "-me-3 mt-12 -rotate-[3.5deg]"
                          : slot === 2
                            ? "-ms-3 mt-16 rotate-[3.5deg]"
                            : ""
                      }`}
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={600}
                        height={600}
                        sizes="(max-width: 1024px) 46vw, 320px"
                        priority={isFocus}
                        loading={isFocus ? "eager" : "lazy"}
                        fetchPriority={isFocus ? "high" : "auto"}
                        unoptimized
                        className={`h-auto w-full object-contain transition-transform duration-700 ease-out-expo ${
                          isFocus
                            ? "group-hover:-translate-y-2 group-hover:scale-[1.03]"
                            : "group-hover:-translate-y-1 group-hover:scale-[1.01]"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* The row is mirrored in RTL, so the left bag is the next one
                  and the left button has to step forward */}
              <button
                type="button"
                onClick={() => setIndex((i) => (isUr ? i + 1 : i - 1 + total) % total)}
                aria-label={isUr ? copy.next : copy.prev}
                className="absolute top-1/2 -left-1 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border-2 border-[#14201a] bg-[#fbf6ea] text-[#14201a] shadow-[4px_4px_0_0_#f79100] transition-all duration-300 hover:scale-105 hover:bg-[#f79100] active:scale-95 active:shadow-none lg:left-0"
              >
                <ChevronLeft size={20} strokeWidth={2.4} />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (isUr ? i - 1 + total : i + 1) % total)}
                aria-label={isUr ? copy.prev : copy.next}
                className="absolute top-1/2 -right-1 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border-2 border-[#14201a] bg-[#fbf6ea] text-[#14201a] shadow-[4px_4px_0_0_#f79100] transition-all duration-300 hover:scale-105 hover:bg-[#f79100] active:scale-95 active:shadow-none lg:right-0"
              >
                <ChevronRight size={20} strokeWidth={2.4} />
              </button>
            </div>

            <div key={focus.slug} className="riot-swap mt-8 text-center">
              <p
                className={`flex items-baseline justify-center gap-3 text-[2rem] uppercase ${displayFont}`}
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center self-center rounded-full bg-[#14201a] font-riot-mono text-[10px] text-[#fbf6ea]">
                  {index + 1}
                </span>
                <span className="leading-none">{focus.name}</span>
              </p>
              <p className="mt-2 font-riot-mono text-[12px] tracking-[0.04em] text-[#5b6660]">
                {focus.note ? `${focus.note} · ` : ""}
                <Link
                  href={`/${locale}/shop/${focus.slug}`}
                  className="underline decoration-fg-subtle underline-offset-4 transition-colors hover:text-[#14201a] hover:decoration-gold-ink"
                >
                  {copy.from} PKR {focus.price}
                </Link>
              </p>

              {/* Pagination ticks */}
              <div className="mt-4 flex items-center justify-center gap-1.5">
                {items.map((item, i) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={item.name}
                    aria-current={i === index}
                    className="group grid h-6 w-6 place-items-center"
                  >
                    <span
                      aria-hidden
                      className={`block h-[3px] rounded-full transition-all duration-500 ease-out-expo ${
                        i === index
                          ? "w-6 bg-[#14201a]"
                          : "w-3 bg-[#14201a]/25 group-hover:bg-[#14201a]/55"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ---- the shout ---- */}
          <div className="order-2 lg:order-1">
            <ul className="hero-in hidden flex-wrap items-center gap-2 lg:flex" style={{ "--d": "0.05s" } as React.CSSProperties}>
              {copy.chips.map((chip) => (
                <li
                  key={chip.label}
                  className="inline-flex items-center gap-2 rounded-full bg-[#fffdf8] px-3.5 py-1.5 font-riot-mono text-[10px] tracking-[0.1em] text-[#14201a] uppercase ring-1 ring-[#e6dcc6] transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: chip.dot }} />
                  {chip.label}
                </li>
              ))}
            </ul>

            {/* Nastaliq's line box already carries the space, so Urdu starts
                tighter and drops the leading back on a wide screen */}
            <h1 className={isUr ? "mt-1 lg:mt-5" : "mt-5"}>
              <span className="block overflow-hidden pb-1">
                <span
                  className={`block text-gold-ink ${isUr ? "origin-right -rotate-1 font-nastaliq leading-[1.8] text-[clamp(1.7rem,3.2vw,2.5rem)] lg:leading-[2.1]" : `${scriptFont} origin-left -rotate-2 leading-[0.95] text-[clamp(2.7rem,6vw,4.6rem)]`}`}
                >
                  {copy.script}
                </span>
              </span>
              <span
                className={`block uppercase ${displayFont} ${
                  isUr
                    ? "leading-[1.75] text-[clamp(2rem,4.2vw,3.4rem)]"
                    : "leading-[0.84] tracking-[0.005em] text-[clamp(3.7rem,10vw,7rem)]"
                }`}
              >
                <span className="block overflow-hidden">
                  <span className="block">
                    {copy.caps[0]}
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span className="block">
                    {copy.caps[1]}
                  </span>
                </span>
              </span>
            </h1>

            <p
              className="hero-in mt-6 max-w-[500px] font-riot-mono text-[14px] leading-[1.7] text-[#5b6660]"
              style={{ "--d": "0.45s" } as React.CSSProperties}
            >
              {copy.body}
            </p>

            <div
              className="hero-in mt-8 flex flex-wrap items-center gap-3"
              style={{ "--d": "0.55s" } as React.CSSProperties}
            >
              <Link href={`/${locale}/shop`} className="btn-riot">
                {copy.primary}
                <ArrowRight size={18} aria-hidden />
              </Link>
              <Link href={`/${locale}/story`} className="btn-riot-outline">
                {copy.secondary}
              </Link>
            </div>

            <div
              className="hero-in mt-8 flex flex-wrap items-center gap-4"
              style={{ "--d": "0.65s" } as React.CSSProperties}
            >
              <div className="inline-flex -rotate-1 items-center gap-3 rounded-[4px] border-2 border-[#14201a] bg-[#fffdf8] px-4 py-2.5 shadow-[3px_3px_0_0_#f79100] transition-transform duration-500 hover:rotate-0">
                <span className="font-riot-display text-4xl leading-none">{copy.rating}</span>
                <span className="flex flex-col gap-1">
                  <span className="flex gap-0.5 text-[#f79100]" aria-hidden>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} size={12} fill="currentColor" strokeWidth={0} />
                    ))}
                  </span>
                  <span className="font-riot-mono text-[11px] leading-tight tracking-[0.04em] text-[#5b6660]">
                    {copy.ratingNote}
                  </span>
                </span>
              </div>

              <span className="hidden items-center gap-2 font-riot-mono text-[12px] uppercase tracking-[0.12em] text-fg-subtle sm:flex">
                <span className="dot-live h-1.5 w-1.5 rounded-full bg-[#1e4d3b]" aria-hidden />
                {copy.origin}
              </span>
            </div>

            {/* On a phone the claims read as a list under the rating */}
            <ul
              className="hero-in mt-6 space-y-2.5 lg:hidden"
              style={{ "--d": "0.7s" } as React.CSSProperties}
            >
              {copy.promises.map((promise, i) => (
                <li key={promise} className="flex items-center gap-3 font-riot-mono text-[11px] tracking-[0.06em] text-[#14201a] uppercase">
                  <span
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-full"
                    style={{ background: copy.chips[i].dot }}
                  >
                    <span className="h-1 w-1 rounded-full bg-[#fbf6ea]" />
                  </span>
                  {promise}
                </li>
              ))}
            </ul>

            <p className="hero-in mt-9 hidden items-center gap-2.5 font-riot-mono text-[10px] uppercase tracking-[0.16em] text-fg-subtle lg:flex" style={{ "--d": "0.8s" } as React.CSSProperties}>
              <MapPin size={13} aria-hidden />
              {copy.scroll}
              <span className="bob-arrow" aria-hidden>
                ↓
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* The torn foot: the section rips into the shelf's claim band */}
      <svg
        aria-hidden
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-12 w-full text-[#163a2c]"
      >
        <path
          fill="currentColor"
          d="M0 34 C14 35, 57 38, 85 38 C113 39, 141 41, 169 37 C197 33, 226 16, 254 16 C282 16, 311 32, 339 35 C367 38, 396 33, 424 33 C452 33, 480 34, 508 33 C536 32, 565 29, 593 26 C621 23, 650 18, 678 17 C706 16, 734 15, 762 18 C790 21, 819 30, 847 33 C875 37, 904 39, 932 39 C960 39, 988 35, 1016 33 C1044 32, 1073 29, 1101 30 C1129 31, 1158 38, 1186 39 C1214 40, 1243 37, 1271 35 C1299 33, 1327 31, 1355 29 C1383 27, 1426 24, 1440 23 V64 H0 Z"
        />
      </svg>
    </section>
  );
}
