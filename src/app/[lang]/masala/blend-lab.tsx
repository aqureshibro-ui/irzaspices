"use client";

import Image from "next/image";
import Link from "next/link";
import { animate, stagger } from "animejs";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Flame } from "lucide-react";
import { formatPrice, whatsappLink, cn } from "@/lib/utils";

export type BlendItem = {
  slug: string;
  name: string;
  image: string;
  price: number;
  note: string | null;
};

type Personality = "hot" | "aromatic" | "earthy" | "green";

type Copy = {
  eyebrow: string;
  title: readonly [string, string];
  sub: string;
  pick: string;
  pickHint: string;
  presets: string;
  presetList: readonly { label: string; slugs: readonly string[] }[];
  cardEyebrow: string;
  cardTitle: string;
  empty: string;
  equal: string;
  total: string;
  cta: string;
  reset: string;
  max: string;
  personalities: Record<Personality, string>;
  fine: string;
  wa: string;
};

const COPY: Record<"en" | "ur", Copy> = {
  en: {
    eyebrow: "The blend lab",
    title: ["Three spices.", "One masala of your own."],
    sub: "Pick three from the shelf. We grind them together in the week you order — one pouch, your ratio, your name on the label.",
    pick: "Choose your spices",
    pickHint: "three, in any order",
    presets: "House starters",
    presetList: [
      { label: "Garam", slugs: ["cumin-powder", "coriander-powder", "black-pepper"] },
      { label: "Hot", slugs: ["red-chilli-powder", "cumin-powder", "coriander-powder"] },
      { label: "Chai", slugs: ["garam-masala", "fennel-seeds", "black-pepper"] },
    ],
    cardEyebrow: "Your blend · 300 g",
    cardTitle: "Your masala",
    empty: "Pick a spice to begin.",
    equal: "Equal parts",
    total: "Blend price",
    cta: "Order this blend",
    reset: "Start over",
    max: "Three is the limit — tap one off to swap.",
    personalities: {
      hot: "Loud and red. Built for karahi, chaat and anything that needs heat.",
      aromatic: "Warm and layered. Garam-style, good on rice, dal and slow braises.",
      earthy: "Deep and grounding. The everyday base for sabzi and chicken.",
      green: "Bright and green. Best over yoghurt, salads and grilled corn.",
    },
    fine: "Ground to order · ships in 2 days",
    wa: "Hi IRZA — I'd like the custom blend",
  },
  ur: {
    eyebrow: "امتزاج لیب",
    title: ["تین مصالحے۔", "ایک اپنا مصالحہ۔"],
    sub: "الماری سے تین مصالحے چنیں۔ جس ہفتے آرڈر کریں اُسی ہفتے اُنہیں ملا کر پیسیں گے — ایک تھیلی، آپ کا تناسب۔",
    pick: "اپنے مصالحے چنیں",
    pickHint: "تین، کسی بھی ترتیب میں",
    presets: "تیار امتزاج",
    presetList: [
      { label: "گرم", slugs: ["cumin-powder", "coriander-powder", "black-pepper"] },
      { label: "تیز", slugs: ["red-chilli-powder", "cumin-powder", "coriander-powder"] },
      { label: "چائے", slugs: ["garam-masala", "fennel-seeds", "black-pepper"] },
    ],
    cardEyebrow: "آپ کا امتزاج · 300 گرام",
    cardTitle: "آپ کا مصالحہ",
    empty: "شروع کرنے کے لیے ایک مصالحہ چنیں۔",
    equal: "برابر حصے",
    total: "امتزاج کی قیمت",
    cta: "یہ امتزاج منگوائیں",
    reset: "دوبارہ شروع",
    max: "تین سے زیادہ نہیں — بدلنے کے لیے کوئی ایک ہٹائیں۔",
    personalities: {
      hot: "تیز اور سرخ۔ کڑاہی، چاٹ اور ہر اُس چیز کے لیے جو گرمی مانگے۔",
      aromatic: "گرم اور تہہ دار۔ گرم مصالحے کی طرح، چاول، دال اور دھیمی پکی کے لیے۔",
      earthy: "گہرا اور زمینی۔ سبزی اور مرغی کی روزمرہ بنیاد۔",
      green: "ہرا اور تازہ۔ دہی، سلاد اور بھٹے کے لیے بہترین۔",
    },
    fine: "آرڈر پر پیسا جاتا ہے · دو دن میں روانہ",
    wa: "السلام علیکم IRZA — مجھے اپنا امتزاج چاہیے",
  },
};

const HOT = new Set(["red-chilli-powder", "chilli-flakes"]);
const GREEN = new Set(["coriander-powder", "fennel-seeds", "turmeric"]);
const AROMATIC = new Set(["garam-masala", "cumin-powder"]);

function personality(slugs: string[], copy: Copy) {
  if (slugs.some((s) => HOT.has(s))) return copy.personalities.hot;
  if (slugs.some((s) => AROMATIC.has(s))) return copy.personalities.aromatic;
  if (slugs.every((s) => GREEN.has(s))) return copy.personalities.green;
  return copy.personalities.earthy;
}

/** Interactive blend composer: three spices in, one custom masala out. */
export function BlendLab({
  items,
  locale,
  whatsappNumber,
}: {
  items: BlendItem[];
  locale: string;
  whatsappNumber: string;
}) {
  const copy = COPY[locale === "ur" ? "ur" : "en"];
  const [picked, setPicked] = useState<string[]>(() =>
    items.filter((i) => ["cumin-powder", "coriander-powder", "black-pepper"].includes(i.slug)).map((i) => i.slug)
  );
  const [nudge, setNudge] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const chosen = picked
    .map((slug) => items.find((item) => item.slug === slug))
    .filter((item): item is BlendItem => Boolean(item));
  const total = chosen.reduce((sum, item) => sum + item.price, 0);

  const toggle = (slug: string) => {
    if (picked.includes(slug)) {
      setPicked(picked.filter((s) => s !== slug));
      return;
    }
    if (picked.length >= 3) {
      setNudge(true);
      return;
    }
    setPicked([...picked, slug]);
  };

  useEffect(() => {
    if (!nudge) return;
    const timer = window.setTimeout(() => setNudge(false), 1800);
    return () => window.clearTimeout(timer);
  }, [nudge]);

  // Re-stage the list whenever the blend changes.
  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = node.querySelectorAll<HTMLElement>("[data-blend-row]");
    if (rows.length === 0) return;
    animate(rows, {
      opacity: [0, 1],
      translateX: locale === "ur" ? [10, 0] : [-10, 0],
      delay: stagger(55),
      duration: 460,
      ease: "out(3)",
    });
  }, [picked, locale]);

  const waText = `${copy.wa}: ${chosen
    .map((item) => item.name)
    .join(" + ")} (equal parts, 300g).`;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)] lg:gap-14">
      {/* ---------------- picker ---------------- */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <p className="flex items-baseline gap-2.5 font-riot-mono text-[10.5px] tracking-[0.18em] text-fg-muted uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
            {copy.pick}
          </p>
          <p className="font-riot-mono text-[10px] tracking-[0.14em] text-fg-subtle uppercase">
            {copy.pickHint}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="me-1 font-riot-mono text-[10px] tracking-[0.14em] text-fg-subtle uppercase">
            {copy.presets}
          </span>
          {copy.presetList.map((preset) => {
            const active = preset.slugs.every((slug) => picked.includes(slug));
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPicked([...preset.slugs])}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 font-riot-mono text-[10.5px] tracking-[0.12em] uppercase transition-colors",
                  active
                    ? "border-fg bg-fg text-bg"
                    : "border-border-strong text-fg-muted hover:border-fg hover:text-fg"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => {
            const active = picked.includes(item.slug);
            return (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => toggle(item.slug)}
                  aria-pressed={active}
                  className={cn(
                    "group relative flex h-full w-full flex-col items-center gap-1 rounded-[4px] border-2 p-3 text-center transition-all duration-300",
                    active
                      ? "border-fg bg-surface shadow-[3px_3px_0_0_var(--gold)]"
                      : "border-border bg-surface/60 hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface"
                  )}
                >
                  <span
                    className={cn(
                      "absolute end-2 top-2 grid h-5 w-5 place-items-center rounded-full border transition-all duration-200",
                      active
                        ? "border-fg bg-fg text-bg"
                        : "border-border-strong bg-transparent text-transparent group-hover:border-fg/60"
                    )}
                    aria-hidden
                  >
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={120}
                    height={120}
                    sizes="120px"
                    className={cn(
                      "h-[74px] w-auto object-contain transition-transform duration-500 ease-out-expo",
                      active ? "-translate-y-0.5 scale-105" : "group-hover:scale-105"
                    )}
                  />
                  <span className="heading-riot mt-1 text-[15px] leading-tight">
                    {item.name}
                  </span>
                  <span className="font-riot-mono text-[10px] text-fg-subtle tabular-nums">
                    {formatPrice(item.price)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p
          className={cn(
            "mt-4 flex items-center gap-2 font-riot-mono text-[10.5px] tracking-[0.08em] uppercase transition-opacity duration-300",
            nudge ? "text-gold opacity-100" : "text-fg-subtle opacity-0"
          )}
          aria-live="polite"
        >
          <Flame size={12} aria-hidden />
          {copy.max}
        </p>
      </div>

      {/* ---------------- the card ---------------- */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-[4px] border-2 border-[#14201a] bg-[#14201a] p-6 text-[#fbf6ea] shadow-[7px_7px_0_0_var(--gold)] sm:p-8"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "radial-gradient(90% 60% at 85% 0%, rgba(217,154,30,0.35), transparent 60%)",
            }}
          />
          <div className="relative">
            <p className="flex items-center justify-between gap-3 border-b border-white/15 pb-4 font-riot-mono text-[10px] tracking-[0.18em] text-[#f79100] uppercase">
              <span>{copy.cardEyebrow}</span>
              <span className="tabular-nums">{String(chosen.length).padStart(2, "0")}/03</span>
            </p>

            <h2 className="heading-riot mt-5 text-[2.25rem] leading-[0.92] text-[#fbf6ea]">
              {copy.cardTitle}
            </h2>

            <ul className="mt-5 space-y-2.5">
              {chosen.length === 0 && (
                <li className="font-riot-mono text-[12px] text-[#fbf6ea]/60">{copy.empty}</li>
              )}
              {chosen.map((item, i) => (
                <li
                  key={item.slug}
                  data-blend-row
                  className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2.5 last:border-0"
                >
                  <span className="heading-riot text-xl text-[#fbf6ea]">
                    {item.name}
                  </span>
                  <span className="font-riot-mono text-[10px] tracking-[0.1em] text-[#fbf6ea]/55 uppercase tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-5 max-w-[42ch] font-riot-mono text-[11.5px] leading-[1.8] text-[#fbf6ea]/70">
              {chosen.length > 0
                ? personality(picked, copy)
                : copy.sub}
            </p>

            <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/15 pt-5">
              <div>
                <p className="font-riot-mono text-[9.5px] tracking-[0.16em] text-[#fbf6ea]/50 uppercase">
                  {copy.total}
                </p>
                <p className="font-riot-display text-3xl leading-none text-[#fbf6ea] tabular-nums">
                  {formatPrice(total)}
                </p>
              </div>
              <p className="font-riot-mono text-[10px] tracking-[0.1em] text-[#fbf6ea]/55 uppercase">
                {copy.equal}
              </p>
            </div>

            {whatsappNumber ? (
              <a
                href={whatsappLink(whatsappNumber, waText)}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={chosen.length === 0}
                className={cn(
                  "mt-5 flex h-12 items-center justify-center gap-2 rounded-[3px] bg-[#f79100] px-6 font-riot-display text-xl tracking-[0.03em] text-[#14201a] uppercase transition-transform duration-300",
                  chosen.length === 0
                    ? "pointer-events-none opacity-40"
                    : "hover:-translate-y-0.5 hover:bg-[#e8ae3d]"
                )}
              >
                {copy.cta}
                <ArrowRight size={18} className="rtl:rotate-180" />
              </a>
            ) : null}

            <p className="mt-3 text-center font-riot-mono text-[9.5px] tracking-[0.14em] text-[#fbf6ea]/45 uppercase">
              {copy.fine}
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setPicked([])}
                className="font-riot-mono text-[10px] tracking-[0.12em] text-[#fbf6ea]/60 uppercase underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#fbf6ea]"
              >
                {copy.reset}
              </button>
              <Link
                href={`/${locale}/shop`}
                className="font-riot-mono text-[10px] tracking-[0.12em] text-[#f79100] uppercase underline decoration-[#f79100]/40 underline-offset-4 transition-colors hover:text-[#fbf6ea]"
              >
                {locale === "ur" ? "پوری الماری دیکھیں" : "Browse the shelf"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
