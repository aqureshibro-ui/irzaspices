"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { usePdp } from "@/store/pdp";
import { cn } from "@/lib/utils";

type TabsDict = {
  description: string;
  ingredients: string;
  shippingInfo: string;
};

/**
 * PDP tabs: description / what's inside / shipping.
 * Accessible tablist with underline indicator.
 */
export function ProductTabs({
  dict,
  description,
  highlights,
  origin,
  netWeight,
  labels,
  facts,
  factLabels,
}: {
  dict: TabsDict;
  description: string | null;
  highlights: string[];
  origin: string | null;
  netWeight: string;
  labels: { origin: string; netWeight: string };
  facts?: {
    ingredients: string;
    usage: string;
    packedIn: string;
    storage: string;
  } | null;
  factLabels?: {
    ingredients: string;
    usage: string;
    allergens: string;
    storage: string;
  };
}) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  /** The picked pack size (100g / 250g / 500g) overrides the default weight. */
  const selectedKey = usePdp((s) => s.selectedKey);
  const weight = selectedKey ?? netWeight;

  const tabs = [
    { label: dict.description, content: description, facts: null },
    {
      label: dict.ingredients,
      content: highlights.length
        ? highlights.join("\n")
        : null,
      list: highlights,
      facts: facts ?? null,
    },
    {
      label: dict.shippingInfo,
      content:
        "Cash on delivery across Pakistan. Free delivery on orders over Rs. 3,000. Dispatched within 1–2 working days from Karachi. 7-day freshness guarantee — contact us if anything is off.",
      facts: null,
    },
  ];

  const current = tabs[active];

  return (
    <div className="max-w-3xl">
      <div role="tablist" aria-label={dict.description} className="flex gap-1 border-b border-border">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`tabpanel-${i}`}
            id={`tab-${i}`}
            onClick={() => setActive(i)}
            className={cn(
              "relative px-4 py-3 text-sm font-medium transition-colors",
              active === i ? "text-brand" : "text-fg-muted hover:text-fg"
            )}
          >
            {tab.label}
            {active === i && (
              <m.span
                layoutId="tab-underline"
                className="absolute inset-x-2 -bottom-px h-0.5 bg-gold"
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={active}
          id={`tabpanel-${active}`}
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="pt-5"
        >
          {current?.facts && factLabels && (
            <dl className="mb-6 grid gap-x-6 gap-y-4 rounded-xl border border-border bg-surface-2/40 p-4 text-[12.5px] leading-[1.7] sm:grid-cols-2">
              {[
                [factLabels.ingredients, current.facts.ingredients],
                [factLabels.usage, current.facts.usage],
                [factLabels.allergens, current.facts.packedIn],
                [factLabels.storage, current.facts.storage],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt className="font-riot-mono text-[8.5px] tracking-[0.16em] text-fg-subtle uppercase">
                    {label}
                  </dt>
                  <dd className="mt-1 text-fg-muted">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {current?.list?.length ? (
            <ul className="space-y-2.5">
              {current.list.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-fg-muted">
                  <span className="mt-1 text-gold" aria-hidden>
                    ✦
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="leading-relaxed text-fg-muted">{current?.content ?? "—"}</p>
          )}

          {(origin || weight) && (
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-5 text-sm">
              {origin && (
                <div className="flex gap-2">
                  <dt className="text-fg-subtle">{labels.origin}</dt>
                  <dd className="font-medium">{origin}</dd>
                </div>
              )}
              <div className="flex gap-2">
                <dt className="text-fg-subtle">{labels.netWeight}</dt>
                <dd className="font-medium">{weight}</dd>
              </div>
            </dl>
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
