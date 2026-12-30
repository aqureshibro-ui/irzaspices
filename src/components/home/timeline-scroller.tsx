"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type TimelineStep = {
  title: string;
  body: string;
};

/**
 * GSAP + ScrollTrigger horizontal timeline (desktop ≥1024px, motion allowed):
 * the whole block pins to the viewport while the four steps scrub sideways,
 * with a gold progress rail tracking the scrub.
 * Mobile and reduced-motion users get a plain responsive grid.
 */
export function TimelineScroller({
  steps,
  header,
}: {
  steps: TimelineStep[];
  header?: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const rail = railRef.current;
    if (!root || !track) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const getDistance = () =>
          Math.max(0, track.scrollWidth - root.clientWidth + 64);

        const rtl =
          typeof document !== "undefined" &&
          document.documentElement.dir === "rtl";

        gsap.to(track, {
          x: () => (rtl ? getDistance() : -getDistance()),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "center center",
            end: () => `+=${getDistance() + 320}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (rail) {
          gsap.fromTo(
            rail,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              transformOrigin: rtl ? "right" : "left",
              scrollTrigger: {
                trigger: root,
                start: "center center",
                end: () => `+=${getDistance() + 320}`,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="overflow-hidden">
      {header}
      <div
        className="mb-12 h-px w-full bg-border-strong/40"
        aria-hidden
      >
        <div
          ref={railRef}
          className="h-px w-full origin-left scale-x-0 bg-gold rtl:origin-right"
        />
      </div>
      <ol
        ref={trackRef}
        className="grid gap-8 sm:grid-cols-2 lg:w-max lg:grid-cols-none lg:flex lg:gap-16 lg:pr-16"
      >
        {steps.map((step, i) => (
          <li key={step.title} className="relative lg:w-[26rem] lg:shrink-0">
            <div className="mb-5 flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand font-display text-base font-semibold text-brand-fg">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className="hidden h-px flex-1 bg-border-strong lg:block"
                aria-hidden
              />
            </div>
            <h3 className="heading-riot text-2xl sm:text-3xl">
              {step.title}
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-fg-muted">
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
