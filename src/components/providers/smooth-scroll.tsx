"use client";

import { useEffect, type ReactNode } from "react";
import type Lenis from "lenis";

/**
 * Lenis smooth scrolling.
 *
 * - Disabled for users who prefer reduced motion.
 * - Disabled on coarse / touch pointers: native touch scrolling is already
 *   smooth and avoids Lenis intercepting the gesture stream.
 * - The Lenis module is loaded dynamically and initialised during browser
 *   idle time so its code (~12KB gzip) and rAF loop do not compete with
 *   first paint / hydration.
 *
 * Exposes `window.lenis` for any scroll-sync code.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let lenis: Lenis | null = null;
    let raf = 0;
    let cancelled = false;

    const start = () => {
      if (cancelled || lenis) return;

      // Runtime-only dynamic import; the type import above is erased.
      void import("lenis")
        .then((mod) => {
          if (cancelled) return;
          const LenisCtor = mod.default;
          lenis = new LenisCtor({
            lerp: 0.1,
            wheelMultiplier: 1,
            touchMultiplier: 1.6,
          });

          (window as unknown as { lenis?: Lenis }).lenis = lenis;

          const loop = (time: number) => {
            lenis?.raf(time);
            raf = requestAnimationFrame(loop);
          };
          raf = requestAnimationFrame(loop);
        })
        .catch(() => {
          // Smooth scrolling is progressive enhancement; native scroll works.
        });
    };

    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 1500 });
    } else {
      timeoutId = setTimeout(start, 250);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, []);

  return <>{children}</>;
}
