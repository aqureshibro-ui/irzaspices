"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatPrice } from "@/lib/utils";
import { useCart, selectSubtotal } from "@/store/cart";
import { useScrollLock } from "@/components/providers/page-transition";
import { cn } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 3000
);

export function CartDrawer({ dict }: { dict: Dictionary }) {
  const { items, isOpen, close, setQuantity, remove } = useCart();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "en";
  const reduced = useReducedMotion();
  const subtotal = selectSubtotal(items);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);

  useScrollLock(isOpen);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={close}
            className="fixed inset-0 z-60 bg-[#14201a]/40 backdrop-blur-[2px]"
            aria-hidden
          />
          <m.aside
            role="dialog"
            aria-modal="true"
            aria-label={dict.cart.title}
            initial={reduced ? { opacity: 0 } : { x: "100%" }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 end-0 z-70 flex w-full max-w-[26rem] flex-col border-s border-border bg-bg-elevated shadow-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="heading-riot text-2xl">
                {dict.cart.title}
                <span className="ms-2 align-middle text-xs font-sans font-medium text-fg-subtle">
                  ({items.reduce((n, i) => n + i.quantity, 0)}{" "}
                  {items.reduce((n, i) => n + i.quantity, 0) === 1
                    ? dict.order.item
                    : dict.order.items}
                  )
                </span>
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label={dict.nav.close}
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-surface-2"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Free shipping progress */}
            {items.length > 0 && (
              <div className="border-b border-border px-5 py-3">
                <p className="mb-2 text-xs font-medium text-fg-muted">
                  {remaining > 0
                    ? dict.cart.freeShippingLeft.replace("{amount}", formatPrice(remaining))
                    : dict.cart.freeShippingUnlocked}
                </p>
                <div
                  role="progressbar"
                  aria-valuenow={Math.round(progress * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 overflow-hidden rounded-full bg-surface-2"
                >
                  <m.div
                    className="h-full rounded-full bg-gold"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 py-16 text-center">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} className="h-12 w-12 text-fg-subtle" aria-hidden>
                    <path d="M6 7h12l-1 13H7L6 7Z" />
                    <path d="M9 7a3 3 0 0 1 6 0" />
                  </svg>
                  <p className="text-sm text-fg-muted">{dict.cart.empty}</p>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-strong"
                  >
                    {dict.cart.emptyCta}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <m.li
                      key={item.key}
                      layout={false}
                      initial={reduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex gap-4 py-4"
                    >
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{item.name}</p>
                            {item.variantLabel && (
                              <p className="text-xs text-fg-subtle">{item.variantLabel}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => remove(item.key)}
                            aria-label={`${dict.cart.remove} — ${item.name}`}
                            className="shrink-0 text-fg-subtle transition-colors hover:text-danger"
                          >
                            <svg viewBox="0 0 24 24" className="h-4 w-4" stroke="currentColor" strokeWidth={1.6} fill="none" aria-hidden>
                              <path d="M5 7h14M10 7V5h4v2m-7 0 .7 12h8.6L17 7" />
                            </svg>
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <QuantityStepper
                            value={item.quantity}
                            onChange={(q) => setQuantity(item.key, q)}
                            labels={{
                              inc: dict.a11y.increaseQuantity,
                              dec: dict.a11y.decreaseQuantity,
                            }}
                          />
                          <span className="text-sm font-semibold">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </m.li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border px-5 py-4">
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-fg-muted">{dict.cart.subtotal}</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <p className="mb-3 text-xs text-fg-subtle">
                  {dict.checkout.guarantee.replace(
                    "{amount}",
                    formatPrice(FREE_SHIPPING_THRESHOLD)
                  )}
                </p>
                <div className="grid gap-2">
                  <Link
                    href={`/${locale}/checkout`}
                    onClick={close}
                    className="flex h-12 items-center justify-center rounded-full bg-brand text-sm font-semibold text-brand-fg transition-colors hover:bg-brand-strong"
                  >
                    {dict.cart.checkout}
                  </Link>
                  <button
                    type="button"
                    onClick={close}
                    className="h-10 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
                  >
                    {dict.cart.continueShopping}
                  </button>
                </div>
              </div>
            )}
          </m.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function QuantityStepper({
  value,
  onChange,
  labels,
  compact = false,
}: {
  value: number;
  onChange: (q: number) => void;
  labels: { inc: string; dec: string };
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[4px] border-2 border-border",
        compact ? "h-8" : "h-9"
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        aria-label={labels.dec}
        className="flex h-full w-8 items-center justify-center rounded-full text-fg-muted transition-colors hover:text-fg disabled:opacity-30"
        disabled={value <= 0}
      >
        −
      </button>
      <span className="w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label={labels.inc}
        className="flex h-full w-8 items-center justify-center rounded-full text-fg-muted transition-colors hover:text-fg"
      >
        +
      </button>
    </div>
  );
}
