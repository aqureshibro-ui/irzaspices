"use client";

import { m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const TAGS = {
  h1: m.h1,
  h2: m.h2,
  h3: m.h3,
  p: m.p,
  span: m.span,
} as const;

/**
 * AnimatedText: splits a string into words and reveals them one by one.
 *
 * - mode="load"  → plays immediately on mount (hero / above-the-fold)
 * - mode="view"  → plays when scrolled into view (sections)
 *
 * The full text is always present in the DOM, so it stays accessible and
 * server-rendered HTML matches the client on hydration. Respects
 * prefers-reduced-motion by rendering the text statically.
 */
export function AnimatedText({
  text,
  as = "span",
  className,
  delay = 0,
  stagger = 0.035,
  mode = "view",
  once = true,
}: {
  text: string;
  as?: keyof typeof TAGS;
  className?: string;
  delay?: number;
  stagger?: number;
  mode?: "load" | "view";
  once?: boolean;
}) {
  const reduced = useReducedMotion();
  const Tag = TAGS[as];
  const words = text.split(" ");

  if (reduced) {
    return <Tag className={cn("inline", className)}>{text}</Tag>;
  }

  return (
    <Tag className={cn("inline", className)}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pt-[0.16em] pb-[0.26em] -mt-[0.16em] -mb-[0.26em]"
        >
          <m.span
            className="inline-block"
            initial={{ opacity: 0, y: "0.55em" }}
            animate={mode === "load" ? { opacity: 1, y: 0 } : undefined}
            whileInView={mode === "view" ? { opacity: 1, y: 0 } : undefined}
            viewport={mode === "view" ? { once, margin: "-60px" } : undefined}
            transition={{
              duration: 0.55,
              delay: delay + index * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </m.span>
        </span>
      ))}
    </Tag>
  );
}
