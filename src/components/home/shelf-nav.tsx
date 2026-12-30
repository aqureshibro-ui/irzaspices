"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/** One card (270px) plus the 16px gap between cards. */
const CARD_STEP = 286;

/**
 * Pagination for the product-rail carousel: a drag hint, prev/next buttons,
 * arrow-key scrolling when the rail is focused, and an aria-live announcement.
 */
export function ShelfNav({
  targetId,
  dragLabel,
  prevLabel,
  nextLabel,
}: {
  targetId: string;
  dragLabel: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const [live, setLive] = useState("");

  const scroll = useCallback(
    (dir: 1 | -1) => {
      const el = document.getElementById(targetId);
      if (!el) return;
      el.scrollBy({ left: dir * CARD_STEP, behavior: "smooth" });
      setLive(dir === 1 ? nextLabel : prevLabel);
    },
    [targetId, nextLabel, prevLabel],
  );

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scroll(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scroll(-1);
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [targetId, scroll]);

  const button =
    "grid h-9 w-9 place-items-center rounded-[4px] border-2 border-[#fbf6ea]/25 text-[#fbf6ea] transition-colors hover:border-[#f79100] hover:text-[#f79100] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f79100]";

  return (
    <div className="mt-2 flex items-center justify-between gap-4">
      <p className="flex items-center gap-2 font-riot-mono text-[10px] tracking-[0.18em] text-[#fbf6ea]/70 uppercase">
        <span aria-hidden>←</span>
        {dragLabel}
        <span aria-hidden>→</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label={prevLabel}
          className={button}
        >
          <ArrowLeft size={15} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label={nextLabel}
          className={button}
        >
          <ArrowRight size={15} aria-hidden />
        </button>
      </div>

      <span aria-live="polite" className="sr-only">
        {live}
      </span>
    </div>
  );
}
