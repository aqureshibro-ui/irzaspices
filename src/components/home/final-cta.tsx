import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/dictionaries";
import { FINAL_CTA, pick } from "@/lib/content/landing";

const SEEDS = [
  { left: "8%", top: "24%", size: 24, color: "#f79100", rotate: -18 },
  { left: "18%", top: "68%", size: 15, color: "#b3392f", rotate: 22 },
  { left: "84%", top: "30%", size: 20, color: "#4e9a7d", rotate: 12 },
  { left: "91%", top: "66%", size: 27, color: "#f79100", rotate: -30 },
  { left: "48%", top: "12%", size: 13, color: "#b3392f", rotate: 8 },
];

/** Final CTA — the last green chapter, one action. */
export function FinalCta({ locale }: { locale: Locale }) {
  return (
    <section className="relative overflow-hidden bg-[#1e4d3b] text-[#fbf6ea]">
      {/* Torn paper edge into the green */}
      <svg
        aria-hidden
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="block h-10 w-full text-bg"
      >
        <path
          fill="currentColor"
          d="M0 0h1440v26c-70-22-118 10-196-4s-128-26-214-8-128 30-214 14-132-28-220-10-132 30-216 8-134-26-180-16-70-12-200-10V0z"
        />
      </svg>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        {SEEDS.map((seed) => (
          <span
            key={`${seed.left}-${seed.top}`}
            className="riot-seed opacity-80"
            style={
              {
                left: seed.left,
                top: seed.top,
                width: seed.size,
                height: Math.round(seed.size * 0.78),
                background: seed.color,
                "--r": `${seed.rotate}deg`,
                "--dur": "10s",
                "--delay": "0.4s",
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_20%,rgba(217,154,30,0.18),transparent_72%)]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="script-accent script-accent--bright -rotate-1 text-[1.9rem] sm:text-[2.2rem]">
          {locale === "ur" ? "ایک آخری بات" : "One last thing"}
        </p>
        <h2 className="mx-auto mt-2 heading-riot text-[clamp(2.9rem,7vw,6rem)] leading-[0.86] text-balance text-[#fbf6ea]">
          {pick(FINAL_CTA.title, locale)}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[14px] leading-[1.8] text-[#fbf6ea]/80 sm:text-[16px]">
          {pick(FINAL_CTA.sub, locale)}
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={`/${locale}/shop`} className="btn-riot">
            {pick(FINAL_CTA.primary, locale)}
            <ArrowRight size={18} aria-hidden />
          </Link>
          <Link href={`/${locale}/contact`} className="btn-riot-outline h-13 px-8 text-[1.3rem]">
            {pick(FINAL_CTA.secondary, locale)}
          </Link>
        </div>

        <p className="mt-7 font-riot-mono text-[10px] tracking-[0.18em] text-[#fbf6ea]/80 uppercase">
          {pick(FINAL_CTA.note, locale)}
        </p>
      </div>
    </section>
  );
}
