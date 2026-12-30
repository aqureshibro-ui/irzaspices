"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Chapter progress rail — the Morpho pattern from the blueprint.
 *
 * Fixed on desktop only, it mirrors the homepage's seven chapters and
 * doubles as a jump menu. Purely navigational: nothing is hidden without it.
 */

const CHAPTERS = [
  { id: "top", en: "Cover", ur: "سرورق" },
  { id: "shelf", en: "The shelf", ur: "الماری" },
  { id: "featured", en: "Purity", ur: "خالص پن" },
  { id: "why", en: "Why IRZA", ur: "کیوں IRZA" },
  { id: "story", en: "Our story", ur: "ہماری کہانی" },
  { id: "process", en: "The making", ur: "بنانے کا سفر" },
  { id: "recipes", en: "Kitchen", ur: "باورچی خانہ" },
] as const;

export function ChapterProgress({ locale }: { locale: Locale }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const nodes = CHAPTERS.map((chapter) => document.getElementById(chapter.id)).filter(
      (node): node is HTMLElement => node !== null
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = CHAPTERS.findIndex((chapter) => chapter.id === entry.target.id);
          if (index >= 0) setActive(index);
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const jump = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const lenis = (window as unknown as { lenis?: { scrollTo: (el: HTMLElement, opts?: object) => void } })
      .lenis;
    if (lenis) {
      lenis.scrollTo(target, { offset: -72, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      aria-label={locale === "ur" ? "صفحے کے ابواب" : "Page chapters"}
      className="fixed end-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-5 xl:flex"
    >
      <p className="font-display text-[11px] tracking-[0.22em] text-fg-subtle tabular-nums">
        {String(active + 1).padStart(2, "0")} / 0{CHAPTERS.length}
      </p>

      <ul className="flex flex-col items-end gap-3">
        {CHAPTERS.map((chapter, i) => {
          const current = i === active;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                onClick={() => jump(chapter.id)}
                aria-current={current ? "true" : undefined}
                aria-label={locale === "ur" ? chapter.ur : chapter.en}
                className="group flex items-center gap-2.5"
              >
                <span
                  className={
                    current
                      ? "text-[9px] font-semibold tracking-[0.2em] text-fg uppercase opacity-100 transition-opacity duration-300"
                      : "text-[9px] font-semibold tracking-[0.2em] text-fg-muted uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  }
                >
                  {locale === "ur" ? chapter.ur : chapter.en}
                </span>
                <span
                  className={
                    current
                      ? "h-px w-7 bg-gold transition-all duration-500"
                      : "h-px w-3.5 bg-border-strong transition-all duration-500 group-hover:w-6 group-hover:bg-gold"
                  }
                />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
