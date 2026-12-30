"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import type { Product } from "@/lib/db/schema";
import { formatPrice, cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { trackEvent } from "@/lib/analytics";

/**
 * Product card: hover lift + image swap + add-to-cart.
 * Used on home, shop grids and related rails.
 */
function weightInGrams(weight: string): number | null {
  const match = weight.match(/(\d+(?:\.\d+)?)\s*(kg|g)/i);
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value <= 0) return null;
  return /kg/i.test(match[2]!) ? value * 1000 : value;
}

export function ProductCard({
  product,
  locale,
  addToCartLabel,
  addedLabel,
  soldOutLabel,
  priority = false,
  index = 0,
}: {
  product: Product;
  locale: string;
  addToCartLabel: string;
  addedLabel: string;
  soldOutLabel: string;
  priority?: boolean;
  index?: number;
}) {
  const [justAdded, setJustAdded] = useState(false);
  const add = useCart((s) => s.add);
  const open = useCart((s) => s.open);
  const reduced = useReducedMotion();

  const image = product.images[0] ?? "/products/irza-collection.png";
  const outOfStock = product.stock <= 0;
  const onSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;

  const handleAdd = () => {
    if (outOfStock) return;
    add({
      key: `${product.slug}:250g`,
      slug: product.slug,
      name,
      image,
      variantKey: "250g",
      variantLabel: "250g",
      price: product.price,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
    open();
    trackEvent({
      type: "add_to_cart",
      label: name,
      productSlug: product.slug,
      productName: name,
      value: product.price,
    });
  };

  const rawName =
    typeof product.name === "object" && product.name !== null
      ? product.name
      : { en: String(product.name) };
  const rawTagline =
    typeof product.tagline === "object" && product.tagline !== null
      ? product.tagline
      : product.tagline
        ? { en: String(product.tagline) }
        : null;

  const name = rawName[locale as "en" | "ur"] ?? rawName.en;
  const tagline = rawTagline
    ? rawTagline[locale as "en" | "ur"] ?? rawTagline.en
    : null;

  // Comparable unit price so shoppers can judge value across pouches.
  const grams = weightInGrams(product.netWeight);
  const pricePer100 = grams ? Math.round((product.price / grams) * 100) : null;
  const savingPercent =
    onSale && product.compareAtPrice
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  return (
    <m.article
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col rounded-[4px] border-2 border-fg/85 bg-surface p-2.5 shadow-[4px_4px_0_0_var(--gold)] dark:shadow-none transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 active:translate-y-1"
    >
      {/* Image */}
      <Link
        href={`/${locale}/shop/${product.slug}`}
        data-cursor-label={locale === "ur" ? "دیکھیں" : "View"}
        className="pack-stage relative block aspect-square overflow-hidden rounded-[2px]"
      >
        <Image
          src={image}
          alt={name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain p-3 transition-transform duration-700 ease-out-expo group-hover:scale-[1.06] group-hover:-rotate-1"
        />

        {/* Index — a quiet catalogue mark */}
        <span className="absolute end-2.5 top-2.5 font-riot-mono text-[9px] tracking-[0.12em] text-fg-subtle tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Badges */}
        <div className="absolute top-2.5 start-2.5 flex flex-col items-start gap-1.5">
          {onSale && (
            <span className="rotate-[-2deg] rounded-[2px] bg-[#b3392f] px-2 py-1 font-riot-mono text-[9px] tracking-[0.1em] text-white uppercase">
              {savingPercent ? `Save ${savingPercent}%` : "Sale"}
            </span>
          )}
          {product.bestseller && (
            <span className="rotate-[-2deg] rounded-[2px] bg-gold px-2 py-1 font-riot-mono text-[9px] tracking-[0.1em] text-[#14201a] uppercase">
              Bestseller
            </span>
          )}
          {outOfStock && (
            <span className="rotate-[-2deg] rounded-[2px] bg-fg px-2 py-1 font-riot-mono text-[9px] tracking-[0.1em] text-bg uppercase">
              {soldOutLabel}
            </span>
          )}
        </div>

        {/* Quick add */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            handleAdd();
          }}
          disabled={outOfStock}
          aria-label={`${addToCartLabel}: ${name}`}
          className={cn(
            "btn-riot-mini absolute inset-x-2.5 bottom-2.5 translate-y-3 opacity-0 shadow-[2px_2px_0_0_#f79100] transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 pointer-coarse:translate-y-0 pointer-coarse:opacity-100",
            justAdded ? "bg-gold text-[#14201a]" : "bg-brand text-brand-fg",
            outOfStock && "cursor-not-allowed bg-fg/60 text-bg shadow-none"
          )}
        >
          {outOfStock ? soldOutLabel : justAdded ? addedLabel : addToCartLabel}
          {!outOfStock && <span aria-hidden>→</span>}
        </button>
      </Link>

      {/* Meta */}
      <div className="mt-3 flex flex-col gap-1 px-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <Link
            href={`/${locale}/shop/${product.slug}`}
            className="heading-riot link-sweep w-fit text-[1.4rem] leading-none transition-colors hover:text-brand sm:text-[1.55rem]"
          >
            {name}
          </Link>
          <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
            {onSale && (
              <span className="font-riot-mono text-[9px] text-fg-subtle line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
            <span className="font-riot-display text-[1.2rem] leading-none tracking-[0.03em] text-fg-muted tabular-nums">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>
        {tagline && (
          <p className="line-clamp-1 font-riot-mono text-[10px] text-fg-muted">{tagline}</p>
        )}
        <p className="mt-auto flex flex-wrap items-center gap-x-1.5 font-riot-mono text-[9px] tracking-[0.12em] text-fg-subtle uppercase">
          <span>{product.netWeight}</span>
          {pricePer100 != null && (
            <>
              <span aria-hidden className="text-gold">●</span>
              <span className="tabular-nums">
                {formatPrice(pricePer100)} {locale === "ur" ? "فی 100 گرام" : "per 100 g"}
              </span>
            </>
          )}
          <span aria-hidden className="text-gold">●</span>
          <span>100% natural</span>
        </p>
      </div>
    </m.article>
  );
}
