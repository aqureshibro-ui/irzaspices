"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { usePdp } from "@/store/pdp";

/**
 * PDP gallery: thumbnail rail + main image with crossfade.
 * Reacts to the variant chosen in ProductPurchase via the pdp store —
 * selecting a weight swaps to that variant's images when defined.
 */
export function ProductGallery({
  images,
  variantImages,
  alt,
}: {
  images: string[];
  variantImages: Record<string, string[]>;
  alt: string;
}) {
  const selectedKey = usePdp((s) => s.selectedKey);
  const select = usePdp((s) => s.select);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  // Reset during render (React-endorsed pattern) when the image set changes.
  const [prevVariant, setPrevVariant] = useState(selectedKey);
  if (selectedKey !== prevVariant) {
    setPrevVariant(selectedKey);
    setActive(0);
  }

  const current =
    (selectedKey && variantImages[selectedKey]?.length
      ? variantImages[selectedKey]
      : images) ?? images;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
      {/* Main image */}
      <div className="relative aspect-square flex-1 overflow-hidden rounded-[4px] border-2 border-fg/85 bg-white shadow-[4px_4px_0_0_var(--gold)]">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={current[active] ?? current[0]}
            initial={reduced ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={current[active] ?? current[0] ?? "/products/irza-collection.png"}
              alt={alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-6 sm:p-10"
            />
          </m.div>
        </AnimatePresence>
        <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      </div>

      {/* Thumbnails */}
      {current.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible sm:pb-0">
          {current.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => {
                setActive(i);
                select(selectedKey);
              }}
              aria-label={`Image ${i + 1}`}
              aria-current={active === i}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border-2 bg-white transition-colors sm:h-20 sm:w-20",
                active === i
                  ? "border-brand"
                  : "border-transparent hover:border-border-strong"
              )}
            >
              <Image
                src={src}
                alt={alt}
                fill
                sizes="80px"
                className="object-contain p-1.5"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
