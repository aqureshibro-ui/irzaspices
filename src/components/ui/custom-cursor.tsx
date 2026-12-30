"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";

/**
 * A two-part cursor: a solid gold pip that tracks the pointer exactly and a
 * brand-green ring that trails it. Hover a link or a `[data-cursor]` element
 * and the ring opens up; add `data-cursor-label="Drag"` to show a mono label.
 *
 * Off on touch screens and under `prefers-reduced-motion` — the native cursor
 * stays untouched there (we only hide it once this mounts, so a failed mount
 * never leaves the page without a cursor).
 */
export function CustomCursor() {
  const dot = useRef<HTMLSpanElement>(null);
  const dotInner = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const ringInner = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const labelText = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const dotEl = dot.current;
    const dotIn = dotInner.current;
    const ringEl = ring.current;
    const ringIn = ringInner.current;
    const labelEl = label.current;
    const labelTextEl = labelText.current;
    if (!dotEl || !dotIn || !ringEl || !ringIn || !labelEl || !labelTextEl) return;

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let visible = false;
    let frame = 0;
    let hovering = false;

    // The native cursor only goes away once the replacement is live.
    const root = document.documentElement;
    root.classList.add("cursor-ready");

    const show = () => {
      if (visible) return;
      visible = true;
      dotEl.dataset.visible = "true";
      ringEl.dataset.visible = "true";
      animate(dotIn, { scale: [0, 1], duration: 420, ease: "out(3)" });
      animate(ringIn, { scale: [0.4, 1], duration: 520, ease: "out(4)" });
    };

    const setHover = (target: Element | null) => {
      const interactive = target?.closest<HTMLElement>(
        "a, button, [role='button'], [data-cursor], input[type='submit'], label, summary"
      );
      const nextHovering = Boolean(interactive);
      if (nextHovering === hovering) return;
      hovering = nextHovering;

      animate(ringIn, {
        scale: nextHovering ? 1.85 : 1,
        opacity: nextHovering ? 0.9 : 1,
        duration: 380,
        ease: "out(3)",
      });
      animate(dotIn, {
        scale: nextHovering ? 0.35 : 1,
        duration: 260,
        ease: "out(3)",
      });

      const text = nextHovering ? (interactive?.dataset.cursorLabel ?? "") : "";
      labelTextEl.textContent = text;
      labelEl.dataset.visible = text ? "true" : "false";
    };

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      show();
      setHover(event.target as Element | null);
    };

    const onLeave = () => {
      visible = false;
      dotEl.dataset.visible = "false";
      ringEl.dataset.visible = "false";
      labelEl.dataset.visible = "false";
    };

    const onDown = () => {
      animate(dotIn, { scale: 0.72, duration: 140, ease: "out(2)" });
      animate(ringIn, { scale: hovering ? 1.55 : 0.82, duration: 180, ease: "out(2)" });
    };

    const onUp = () => {
      animate(dotIn, { scale: hovering ? 0.35 : 1, duration: 260, ease: "out(3)" });
      animate(ringIn, { scale: hovering ? 1.85 : 1, duration: 300, ease: "out(3)" });
    };

    const tick = () => {
      // Ease the ring toward the pointer; the pip never lags.
      ringX += (pointerX - ringX) * 0.16;
      ringY += (pointerY - ringY) * 0.16;
      dotEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      labelEl.style.transform = `translate3d(${ringX}px, ${ringY + 40}px, 0)`;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("cursor-ready");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200] hidden lg:block">
      <span
        ref={dot}
        data-visible="false"
        className="cursor-layer absolute top-0 left-0 -mt-1.5 -ml-1.5"
      >
        <span
          ref={dotInner}
          className="block h-3 w-3 rounded-full bg-gold shadow-[0_0_0_1px_rgb(20_32_26_/_0.15)]"
        />
      </span>

      <span
        ref={ring}
        data-visible="false"
        className="cursor-layer absolute top-0 left-0 -mt-[22px] -ml-[22px]"
      >
        <span
          ref={ringInner}
          className="block h-11 w-11 rounded-full border-[1.5px] border-brand/70"
        />
      </span>

      <span ref={label} data-visible="false" className="cursor-layer absolute top-0 left-0">
        <span className="block -translate-x-1/2 rounded-full bg-fg px-2.5 py-1 font-riot-mono text-[10px] tracking-[0.14em] whitespace-nowrap text-bg uppercase">
          <span ref={labelText} />
        </span>
      </span>
    </div>
  );
}
