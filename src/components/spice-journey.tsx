"use client";

import { useRef, useState, useEffect } from "react";
import { m, useScroll, useTransform, useSpring, useMotionValueEvent, useReducedMotion } from "framer-motion";
import Image from "next/image";

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

export interface SpiceJourneyStage {
  title: string;
  body: string;
  emoji: string;
}

export interface SpiceJourneyProps {
  /** Brand name shown in the footer badge. */
  brandName?: string;
  /** Website URL shown in the footer badge. */
  url?: string;
  /** Logo image src for the footer badge. */
  logoSrc?: string;
  /** Override the default stages. */
  stages?: SpiceJourneyStage[];
}

const DEFAULT_STAGES: SpiceJourneyStage[] = [
  { title: "Sourcing & Harvest", body: "Cultivating and gathering spices at their peak potency.", emoji: "🌱" },
  { title: "Processing", body: "Cleaning, drying, and preparing spices for preservation.", emoji: "⚙️" },
  { title: "Quality Control", body: "Rigorous checks to ensure purity and optimal flavor.", emoji: "🔬" },
  { title: "Packaging", body: "Sealing spices in protective, airtight containers.", emoji: "📦" },
  { title: "Home Storage", body: "Storing in cool, dark places for maximum freshness.", emoji: "🧂" },
];

/* Thresholds at which each stage reveals, in scroll progress. */
const THRESHOLDS = [0.08, 0.28, 0.48, 0.68, 0.88];

/* Desktop node positions as % of the 1920x1080 SVG canvas. */
const NODES: { x: number; y: number; label: "above" | "below" }[] = [
  { x: 16.5, y: 81.5, label: "below" },
  { x: 36.5, y: 57.4, label: "above" },
  { x: 50.5, y: 29.6, label: "below" },
  { x: 67.2, y: 74.1, label: "above" },
  { x: 85.4, y: 52.3, label: "below" },
];

/* The winding S-road. */
const ROAD_PATH =
  "M -50 880 H 330 C 420 880 490 820 490 750 C 490 670 560 620 650 620 H 700 C 780 620 795 560 795 500 C 795 400 870 320 970 320 C 1070 320 1145 400 1145 500 V 800 C 1145 880 1210 945 1290 945 C 1370 945 1430 880 1430 800 C 1430 650 1520 565 1640 565 H 1970";

const SPRING = { stiffness: 100, damping: 30 };

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function SpiceJourney({
  brandName = "IRZA",
  url = "https://irzaspices.vercel.app",
  logoSrc,
  stages = DEFAULT_STAGES,
}: SpiceJourneyProps) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(rawProgress, SPRING);

  const [revealedCount, setRevealedCount] = useState(0);

  useMotionValueEvent(progress, "change", (v) => {
    const count = THRESHOLDS.filter((t) => v >= t).length;
    setRevealedCount(count);
  });

  // Respect reduced motion: reveal everything immediately, no drawing.
  useEffect(() => {
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRevealedCount(stages.length);
    }
  }, [reduced, stages.length]);

  const pathLength = useTransform(progress, [0, 1], [0, 1]);
  const markerDistance = useTransform(progress, [0, 1], ["0%", "100%"]);

  const nodeTones = ["#C8B4A6", "#B8A598", "#A89888", "#8F7F73", "#7A6F66"];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="spice-journey-title"
      className="relative"
    >
      {/* Tall scroll container for the desktop sticky experience */}
      <div className="hidden lg:block" style={{ height: "400vh" }}>
        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden bg-[#FAF3EB] dark:bg-[#1a2420]">
          <div className="relative aspect-[1920/1080] w-full max-w-full">
            {/* Decorative SVG road */}
            <svg
              aria-hidden
              viewBox="0 0 1920 1080"
              className="absolute inset-0 h-full w-full text-[#3F3F3F] dark:text-[#d4cfc4]"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Faint road base */}
              <path
                d={ROAD_PATH}
                fill="none"
                stroke="currentColor"
                strokeWidth={90}
                strokeLinecap="round"
                opacity={reduced ? 0.15 : 0.12}
              />
              {/* White dashed center line (always visible faintly) */}
              <path
                d={ROAD_PATH}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={5}
                strokeDasharray="18 14"
                strokeLinecap="round"
                opacity={0.5}
              />
              {/* Drawn road overlay */}
              {!reduced && (
                <m.path
                  d={ROAD_PATH}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={90}
                  strokeLinecap="round"
                  style={{ pathLength }}
                  opacity={0.95}
                />
              )}
            </svg>

            {/* Title */}
            <m.div
              initial={reduced ? false : { opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-1/2 top-[6%] -translate-x-1/2 text-center"
            >
              <p className="font-riot-script text-[1.3rem] text-[#f79100] md:text-[1.6rem]">
                From soil to spoon
              </p>
              <h2
                id="spice-journey-title"
                className="mt-1 font-riot-display text-3xl uppercase tracking-tight text-[#3F3F3F] dark:text-[#fbf6ea] md:text-5xl"
              >
                The Spice Journey: From Farm to Flavor
              </h2>
            </m.div>

            {/* Nodes */}
            {stages.map((stage, i) => {
              const node = NODES[i];
              if (!node) return null;
              const revealed = reduced ? true : i < revealedCount;
              const tone = nodeTones[i % nodeTones.length];
              return (
                <div
                  key={stage.title}
                  className="absolute"
                  style={{ left: `${node.x}%`, top: `${node.y}%`, transform: "translate(-50%, -50%)" }}
                >
                  {/* Stem */}
                  <m.div
                    initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
                    animate={revealed ? { scaleY: 1 } : { scaleY: 0 }}
                    transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: node.label === "above" ? "bottom" : "top" }}
                    className="absolute left-1/2 h-10 w-px -translate-x-1/2 bg-[#C8B4A6]"
                  >
                    <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#C8B4A6]" />
                  </m.div>

                  {/* Node */}
                  <m.div
                    initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    animate={revealed ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    whileHover={{ scale: 1.08 }}
                    className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full text-3xl shadow-sm transition-shadow hover:shadow-lg"
                    style={{ backgroundColor: tone }}
                  >
                    <span aria-hidden>{stage.emoji}</span>
                  </m.div>

                  {/* Text block */}
                  <m.div
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={`absolute left-1/2 -translate-x-1/2 max-w-[220px] text-center ${
                      node.label === "above" ? "bottom-[130px]" : "top-[130px]"
                    }`}
                  >
                    <p className="font-riot-display text-base uppercase tracking-wide text-[#3F3F3F] dark:text-[#fbf6ea]">{stage.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[#3F3F3F]/70 dark:text-[#fbf6ea]/70">{stage.body}</p>
                  </m.div>
                </div>
              );
            })}

            {/* Glowing marker */}
            {!reduced && (
              <m.div
                className="pointer-events-none absolute h-5 w-5 rounded-full bg-[#f79100] shadow-[0_0_18px_4px_rgba(217,154,30,0.6)] dot-pulse"
                style={{
                  offsetPath: `path('${ROAD_PATH}')`,
                  offsetDistance: markerDistance,
                  offsetRotate: "0deg",
                  left: 0,
                  top: 0,
                }}
              />
            )}

            {/* Footer badge bottom-right */}
            <div className="pointer-events-none absolute bottom-6 right-6 flex items-center gap-3 rounded-full bg-white/80 px-4 py-2 shadow-md backdrop-blur dark:bg-black/40">
              {logoSrc && (
                <Image src={logoSrc} alt={brandName ?? ""} width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
              )}
              <div className="text-right">
                <p className="text-xs font-bold text-[#3F3F3F] dark:text-[#fbf6ea]">{brandName}</p>
                <p className="text-[10px] text-[#3F3F3F]/60 dark:text-[#fbf6ea]/60">{url}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: vertical road */}
      <div className="bg-[#FAF3EB] py-16 dark:bg-[#1a2420] lg:hidden">
        <div className="mx-auto max-w-md px-6">
          <p className="text-center font-riot-script text-[1.2rem] text-[#f79100]">From soil to spoon</p>
          <h2 className="mt-1 text-center font-riot-display text-2xl uppercase text-[#3F3F3F] dark:text-[#fbf6ea]">
            The Spice Journey: From Farm to Flavor
          </h2>

          <div className="relative mt-10">
            {/* Vertical road */}
            <svg aria-hidden className="absolute left-6 top-0 h-full w-12 text-[#3F3F3F] dark:text-[#d4cfc4]" viewBox="0 0 48 600" preserveAspectRatio="none">
              <path d="M24 0 V600" fill="none" stroke="currentColor" strokeWidth={40} strokeLinecap="round" opacity={0.12} />
              <path d="M24 0 V600" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 8" strokeLinecap="round" opacity={0.6} />
              {!reduced && (
                <m.path
                  d="M24 0 V600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={40}
                  strokeLinecap="round"
                  style={{ pathLength: rawProgress }}
                  opacity={0.9}
                />
              )}
            </svg>

            <ol className="relative space-y-10 pl-20">
              {stages.map((stage, i) => (
                <m.li
                  key={stage.title}
                  initial={reduced ? false : { opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <span
                    className="absolute -left-[52px] top-1 flex h-10 w-10 items-center justify-center rounded-full text-lg"
                    style={{ backgroundColor: nodeTones[i % nodeTones.length] }}
                  >
                    <span aria-hidden>{stage.emoji}</span>
                  </span>
                  <p className="font-riot-display text-base uppercase tracking-wide text-[#3F3F3F] dark:text-[#fbf6ea]">{stage.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#3F3F3F]/70 dark:text-[#fbf6ea]/70">{stage.body}</p>
                </m.li>
              ))}
            </ol>
          </div>

          {/* Footer badge */}
          <div className="mt-10 flex items-center justify-end gap-3">
            {logoSrc && (
              <Image src={logoSrc} alt={brandName ?? ""} width={24} height={24} className="h-6 w-6 rounded-full object-cover" />
            )}
            <div className="text-right">
              <p className="text-xs font-bold text-[#3F3F3F] dark:text-[#fbf6ea]">{brandName}</p>
              <p className="text-[10px] text-[#3F3F3F]/60 dark:text-[#fbf6ea]/60">{url}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpiceJourney;
