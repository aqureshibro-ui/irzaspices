"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { m } from "framer-motion";
import { formatPrice, whatsappLink, cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { trackEvent } from "@/lib/analytics";
import { usePdp } from "@/store/pdp";
import { QuantityStepper } from "@/components/cart/cart-drawer";
import { WHATSAPP_NUMBER, HAS_WHATSAPP } from "@/lib/site";

type Variant = { key: string; label: string; price: number | null; stock: number };

type ProductInfo = {
  slug: string;
  name: string;
  tagline: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  netWeight: string;
  images: string[];
  origin: string | null;
};

type DictSlice = {
  addToCart: string;
  added: string;
  soldOut: string;
  onlyLeft: string;
  inStock: string;
  selectWeight: string;
  quantity: string;
  whatsappOrder: string;
  a11y: { increaseQuantity: string; decreaseQuantity: string; openCart: string };
};

const WHATSAPP = WHATSAPP_NUMBER;

/**
 * PDP purchase panel: variant picker, quantity, add-to-cart,
 * price with compare-at, stock signals, WhatsApp order CTA.
 */
export function ProductPurchase({
  product,
  variants,
  variantImages = {},
  dict,
  locale,
}: {
  product: ProductInfo;
  variants: Variant[];
  /** Per-variant gallery images — drives the "size changes the photo" effect. */
  variantImages?: Record<string, string[]>;
  dict: DictSlice;
  locale: string;
}) {
  const add = useCart((s) => s.add);
  const selectKey = usePdp((s) => s.selectedKey);
  const select = usePdp((s) => s.select);

  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [showBar, setShowBar] = useState(false);

  // Reveal the compact mobile buy bar only once the main CTA scrolls away.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setShowBar(window.scrollY > 520);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const defaultVariant = variants[0] ?? null;
  const activeKey = selectKey ?? defaultVariant?.key ?? null;
  const active = variants.find((v) => v.key === activeKey) ?? defaultVariant;

  const lastSlug = useRef(product.slug);

  useEffect(() => {
    // Navigating to another product must not carry the previous size over.
    if (lastSlug.current !== product.slug) {
      lastSlug.current = product.slug;
      setQty(1);
      select(defaultVariant?.key ?? null);
      return;
    }
    if (!selectKey && defaultVariant) select(defaultVariant.key);
    // Only on mount / product change — later switches come from the picker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug]);

  const price = active?.price ?? product.price;
  const outOfStock = (active?.stock ?? product.stock) <= 0;
  const lowStock = !outOfStock && (active?.stock ?? product.stock) <= 5;
  /** The "was" price only applies to the base 250g pouch. */
  const showCompare =
    active?.price == null && !!product.compareAtPrice && product.compareAtPrice > price;

  const image =
    variantImages[activeKey ?? ""]?.[0] ?? product.images[0] ?? "/products/irza-collection.png";

  const handleAdd = () => {
    if (outOfStock) return;
    add(
      {
        key: `${product.slug}:${activeKey ?? "default"}`,
        slug: product.slug,
        name: product.name,
        image,
        variantKey: activeKey,
        variantLabel: active?.label ?? null,
        price,
      },
      qty
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
    trackEvent({
      type: "add_to_cart",
      label: product.name,
      productSlug: product.slug,
      productName: product.name,
      value: price * qty,
    });
  };

  const waText = useMemo(
    () =>
      `Assalam-o-Alaikum IRZA! I'd like to order:\n\n• ${product.name}${
        active ? ` (${active.label})` : ""
      } × ${qty} — ${formatPrice(price * qty)}\n\nTotal: ${formatPrice(
        price * qty
      )}\n(Cash on delivery)`,
    [product.name, active, qty, price]
  );

  return (
    <div className="pb-24 lg:pb-0">
      {/* Heading */}
      <p className="font-riot-mono text-[10.5px] font-medium tracking-[0.18em] text-gold-ink uppercase">
        {product.tagline ?? "100% Natural · No Additives"}
      </p>
      <h1 className="heading-riot mt-2 text-[clamp(2.25rem,3.6vw,3.1rem)]">
        {product.name}
      </h1>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="font-riot-display text-4xl leading-none tracking-[0.02em] tabular-nums">
          {formatPrice(price)}
        </span>
        {showCompare && (
          <span className="font-riot-mono text-sm text-fg-subtle line-through tabular-nums">
            {formatPrice(product.compareAtPrice!)}
          </span>
        )}
        <span className="rounded-full bg-gold-soft px-2.5 py-1 font-riot-mono text-[10px] font-medium tracking-[0.12em] text-gold-ink uppercase">
          {active?.key ?? product.netWeight}
        </span>
      </div>

      <p className="mt-4 max-w-xl font-riot-mono text-[12px] leading-[1.7] text-fg-muted">
        {product.origin ? `${product.origin}` : ""}
        {product.origin && " · "}
        {dict.inStock}
        {lowStock && (
          <span className="ms-1 font-medium text-danger">
            · {dict.onlyLeft.replace("{n}", String(active?.stock ?? product.stock))}
          </span>
        )}
      </p>

      <div className="mt-6 border-t border-border pt-6">
        {/* Variants */}
        {variants.length > 1 && (
          <div className="mb-5">
            <p className="mb-2.5 text-xs font-semibold tracking-widest text-fg-muted uppercase">
              {dict.selectWeight}
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const isActive = v.key === activeKey;
                return (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => select(v.key)}
                    disabled={v.stock <= 0}
                    aria-pressed={isActive}
                    className={`relative flex h-11 min-w-20 items-center justify-center rounded-[4px] border-2 px-4 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "border-fg bg-fg text-bg shadow-[3px_3px_0_0_var(--gold)]"
                        : "border-border hover:border-fg"
                    } ${v.stock <= 0 ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    {v.label}
                    {isActive && (
                      <m.span
                        layoutId="variant-pill"
                        className="absolute inset-0 rounded-full border-2 border-gold"
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity + add */}
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper
            value={qty}
            onChange={(q) => setQty(Math.max(1, q))}
            labels={{ inc: dict.a11y.increaseQuantity, dec: dict.a11y.decreaseQuantity }}
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            className={`group flex h-12 flex-1 min-w-48 items-center justify-center gap-2 rounded-[4px] border-2 text-sm font-semibold tracking-[0.04em] transition-all duration-300 ${
              outOfStock
                ? "cursor-not-allowed border-border bg-surface-2 text-fg-subtle"
                : justAdded
                  ? "border-fg bg-gold text-[#14201a] shadow-[4px_4px_0_0_var(--gold)]"
                  : "border-fg bg-fg text-bg shadow-[4px_4px_0_0_var(--gold)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--gold)] active:translate-y-0.5 active:shadow-[2px_2px_0_0_var(--gold)]"
            }`}
          >
            {outOfStock
              ? dict.soldOut
              : justAdded
                ? `✓ ${dict.added}`
                : dict.addToCart}
          </button>
        </div>

        {/* WhatsApp — only rendered when a real order number is configured */}
        {HAS_WHATSAPP ? (
          <a
            href={whatsappLink(WHATSAPP, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex h-12 w-full items-center justify-center gap-2.5 rounded-[4px] border-2 border-[#25D366] text-sm font-semibold text-[#25D366] shadow-[3px_3px_0_0_var(--gold)] transition-colors hover:bg-[#25D366] hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4.5 w-4.5" aria-hidden>
              <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88Z" />
            </svg>
            {dict.whatsappOrder}
          </a>
        ) : null}

        <p className="mt-4 text-center text-xs text-fg-subtle">
          {locale === "ur"
            ? "مفت ڈلیوری · آن ڈیلیویری ادائیگی · 7 دن کی واپسی"
            : "Free delivery over Rs. 3,000 · Cash on delivery · 7-day returns"}
        </p>
      </div>

      {/* Sticky mobile buy bar — appears once the main CTA is out of view */}
      <div
        aria-hidden={!showBar}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t-2 border-fg/85 bg-surface/95 px-3 pt-3 backdrop-blur-md transition-transform duration-300 ease-out-expo lg:hidden",
          "pb-[max(0.75rem,env(safe-area-inset-bottom))]",
          showBar ? "translate-y-0" : "pointer-events-none translate-y-full"
        )}
      >
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0">
            <p className="truncate font-riot-mono text-[9px] tracking-[0.14em] text-fg-subtle uppercase">
              {product.name} · {active?.label ?? product.netWeight}
            </p>
            <p className="font-riot-display text-lg leading-none tracking-[0.02em] tabular-nums">
              {formatPrice(price * qty)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            tabIndex={showBar ? 0 : -1}
            className={cn(
              "ms-auto flex h-11 flex-1 items-center justify-center gap-2 rounded-[4px] border-2 border-fg text-sm font-semibold transition-colors",
              outOfStock
                ? "cursor-not-allowed bg-surface-2 text-fg-subtle"
                : justAdded
                  ? "bg-gold text-[#14201a]"
                  : "bg-brand text-brand-fg active:scale-[0.98]"
            )}
          >
            {outOfStock
              ? dict.soldOut
              : justAdded
                ? `✓ ${dict.added}`
                : dict.addToCart}
          </button>
        </div>
      </div>
    </div>
  );
}
