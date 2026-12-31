"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useCart, selectSubtotal } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { getSessionId } from "@/lib/analytics";
import { QuantityStepper } from "@/components/cart/cart-drawer";

const FREE_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 3000
);

const PROVINCES = [
  "Sindh",
  "Punjab",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
];

type Dict = {
  contact: string;
  fullName: string;
  phone: string;
  email: string;
  shipping: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
  notesPlaceholder: string;
  payment: string;
  cod: string;
  codSub: string;
  orderSummary: string;
  placeOrder: string;
  placing: string;
  guarantee: string;
  selectProvince: string;
  required: string;
  invalidPhone: string;
  cartTitle: string;
  empty: string;
  emptyCta: string;
  subtotal: string;
  shippingLabel: string;
  free: string;
  total: string;
  freeShippingLeft: string;
  freeShippingUnlocked: string;
  continueShopping: string;
  remove: string;
  a11y: { increaseQuantity: string; decreaseQuantity: string };
};

type OrderResponse = {
  ok: boolean;
  code: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  offerTitle: string | null;
  total: number;
  whatsappUrl: string;
};

type AppliedOffer = {
  code: string | null;
  title: string;
  discount: number;
  freeShipping: boolean;
};

/**
 * COD checkout: contact + address form, order summary with live
 * free-shipping progress, POST to /api/orders, then success screen
 * with WhatsApp confirmation CTA.
 */
export function CheckoutForm({
  dict,
  locale,
}: {
  dict: Dict;
  locale: string;
}) {
  const { items, setQuantity, remove, clear } = useCart();
  const subtotal = selectSubtotal(items);
  const baseShippingFee = subtotal >= FREE_THRESHOLD ? 0 : 250;
  const reduced = useReducedMotion();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<OrderResponse | null>(null);
  const [offerCode, setOfferCode] = useState("");
  const [appliedOffer, setAppliedOffer] = useState<AppliedOffer | null>(null);
  const [applying, setApplying] = useState(false);
  const [offerMessage, setOfferMessage] = useState<string | null>(null);

  const shippingFee = appliedOffer?.freeShipping ? 0 : baseShippingFee;
  const discount = appliedOffer?.discount ?? 0;
  const total = Math.max(0, subtotal + shippingFee - discount);
  const remaining = Math.max(0, FREE_THRESHOLD - subtotal);

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    notes: "",
  });

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setFieldErrors((fe) => ({ ...fe, [key]: "" }));
    };

  const phoneValid = useMemo(
    () => /^(\+?92|0)?3\d{9}$/.test(form.phone.replace(/[\s-]/g, "")),
    [form.phone]
  );

  const handleApplyOffer = async () => {
    if (items.length === 0) return;
    setApplying(true);
    setOfferMessage(null);
    try {
      const res = await fetch("/api/offers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: offerCode.trim(),
          items: items.map((item) => ({ slug: item.slug, quantity: item.quantity })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        code?: string | null;
        title?: string | null;
        discount?: number;
        freeShipping?: boolean;
      };
      if (!res.ok || !data.ok) {
        setAppliedOffer(null);
        setOfferMessage(data.error ?? "That offer is not available.");
        return;
      }
      if (!data.title || ((data.discount ?? 0) === 0 && !data.freeShipping)) {
        setAppliedOffer(null);
        setOfferMessage("No offer applies to this cart yet.");
        return;
      }
      setAppliedOffer({
        code: data.code ?? null,
        title: data.title,
        discount: data.discount ?? 0,
        freeShipping: Boolean(data.freeShipping),
      });
      setOfferMessage(data.discount ? "Offer applied." : "Free delivery applied.");
    } catch {
      setOfferMessage("Could not check that offer. Try again.");
    } finally {
      setApplying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!phoneValid) {
      setFieldErrors({ phone: dict.invalidPhone });
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          ...form,
          phone: form.phone.replace(/[\s-]/g, ""),
          offerCode: appliedOffer?.code ?? offerCode.trim(),
          sessionId: getSessionId(),
          items: items.map((i) => ({
            slug: i.slug,
            variantKey: i.variantKey,
            name: i.name,
            image: i.image,
            price: i.price,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.issues) {
          setFieldErrors(
            Object.fromEntries(
              Object.entries(data.issues).map(([k, v]) => [k, (v as string[])[0] ?? ""])
            )
          );
        }
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setResult(data as OrderResponse);
      clear();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- Success screen ---------- */
  if (result) {
    return (
      <m.div
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-xl py-10 text-center"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path d="m5 13 4 4L19 7" />
          </svg>
        </div>
        <h2 className="heading-riot text-[clamp(2rem,4vw,2.8rem)] leading-[0.95]">
          {locale === "ur" ? "آرڈر کی تصدیق ہو گئی" : "Order confirmed"}
        </h2>
        <p className="mt-3 text-fg-muted">
          {locale === "ur"
            ? `ہمیں آپ کا آرڈر ${result.code} موصول ہو گیا ہے۔ ہماری ٹیم آپ سے تصدیق کے لیے جلد رابطہ کرے گی۔`
            : `We've received your order ${result.code}. Our team will call you shortly to confirm.`}
        </p>
        <div className="mt-6 rounded-2xl border border-border bg-surface p-5 text-start text-sm">
          <div className="flex justify-between py-1">
            <span className="text-fg-muted">Order code</span>
            <span className="font-semibold">{result.code}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-fg-muted">Total (COD)</span>
            <span className="font-semibold">{formatPrice(result.total)}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-fg-muted">Delivery</span>
            <span className="font-semibold">
              {result.shippingFee === 0 ? "Free" : formatPrice(result.shippingFee)}
            </span>
          </div>
          {result.discount > 0 && (
            <div className="flex justify-between py-1">
              <span className="text-fg-muted">
                Discount{result.offerTitle ? ` · ${result.offerTitle}` : ""}
              </span>
              <span className="font-semibold text-brand">−{formatPrice(result.discount)}</span>
            </div>
          )}
        </div>
        <div className="mt-6 grid gap-3">
          {result.whatsappUrl ? (
            <a
              href={result.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4.5 w-4.5" aria-hidden>
                <path d="M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88Zm5.42-13.3a11.82 11.82 0 0 0-7.42-3.5c-6.54 0-11.88 5.33-11.88 11.89 0 2.1.55 4.14 1.6 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45c6.54 0 11.88-5.34 11.88-11.9 0-3.17-1.24-6.16-3.49-8.41Z" />
              </svg>
              Send details on WhatsApp
            </a>
          ) : null}
          <Link
            href={`/${locale}`}
            className="flex h-12 items-center justify-center rounded-full border border-border text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            {locale === "ur" ? "ہوم پر واپس" : "Back to home"}
          </Link>
        </div>
      </m.div>
    );
  }

  /* ---------- Empty cart ---------- */
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <p className="text-fg-muted">{dict.empty}</p>
        <Link
          href={`/${locale}/shop`}
          className="rounded-full bg-brand px-6 py-3 text-sm font-medium text-brand-fg"
        >
          {dict.emptyCta}
        </Link>
      </div>
    );
  }

  /* ---------- Form ---------- */
  const inputCls =
    "h-12 w-full rounded-xl border border-border bg-bg px-4 text-sm outline-none transition-colors placeholder:text-fg-subtle focus:border-brand";
  const labelCls = "mb-1.5 block text-sm font-medium";
  const errCls = "mt-1 text-xs text-danger";

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <div className="space-y-10">
        {/* Contact */}
        <fieldset>
          <legend className="mb-4 heading-riot text-xl">
            01 · {dict.contact}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className={labelCls}>
                {dict.fullName} <span className="text-danger">*</span>
              </label>
              <input
                id="customerName"
                required
                autoComplete="name"
                value={form.customerName}
                onChange={set("customerName")}
                className={inputCls}
                aria-invalid={!!fieldErrors.customerName}
              />
              {fieldErrors.customerName && (
                <p className={errCls}>{fieldErrors.customerName}</p>
              )}
            </div>
            <div>
              <label htmlFor="phone" className={labelCls}>
                {dict.phone} <span className="text-danger">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                required
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="03XX XXXXXXX"
                value={form.phone}
                onChange={set("phone")}
                className={inputCls}
                aria-invalid={!!fieldErrors.phone}
              />
              {fieldErrors.phone && <p className={errCls}>{fieldErrors.phone}</p>}
            </div>
            <div>
              <label htmlFor="email" className={labelCls}>
                {dict.email}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={set("email")}
                className={inputCls}
              />
            </div>
          </div>
        </fieldset>

        {/* Address */}
        <fieldset>
          <legend className="mb-4 heading-riot text-xl">
            02 · {dict.shipping}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="address" className={labelCls}>
                {dict.address} <span className="text-danger">*</span>
              </label>
              <input
                id="address"
                required
                autoComplete="street-address"
                value={form.address}
                onChange={set("address")}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="city" className={labelCls}>
                {dict.city} <span className="text-danger">*</span>
              </label>
              <input
                id="city"
                required
                autoComplete="address-level2"
                value={form.city}
                onChange={set("city")}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="province" className={labelCls}>
                {dict.province} <span className="text-danger">*</span>
              </label>
              <select
                id="province"
                required
                value={form.province}
                onChange={set("province")}
                className={inputCls}
              >
                <option value="">{dict.selectProvince}</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="postalCode" className={labelCls}>
                {dict.postalCode}
              </label>
              <input
                id="postalCode"
                autoComplete="postal-code"
                value={form.postalCode}
                onChange={set("postalCode")}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="notes" className={labelCls}>
                {dict.notes}
              </label>
              <textarea
                id="notes"
                rows={3}
                placeholder={dict.notesPlaceholder}
                value={form.notes}
                onChange={set("notes")}
                className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-sm outline-none transition-colors placeholder:text-fg-subtle focus:border-brand"
              />
            </div>
          </div>
        </fieldset>

        {/* Payment */}
        <fieldset>
          <legend className="mb-4 heading-riot text-xl">
            03 · {dict.payment}
          </legend>
          <div className="flex gap-4 rounded-2xl border-2 border-brand bg-brand-soft p-5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-brand">
              <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{dict.cod}</p>
              <p className="mt-1 text-sm text-fg-muted">{dict.codSub}</p>
            </div>
          </div>
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="rounded-3xl border border-border bg-surface p-6">
          <h2 className="heading-riot text-xl">{dict.orderSummary}</h2>

          <ul className="mt-5 divide-y divide-border">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3 py-3.5">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="56px"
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
                    <span className="text-sm font-semibold tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <QuantityStepper
                      compact
                      value={item.quantity}
                      onChange={(q) => setQuantity(item.key, q)}
                      labels={{
                        inc: dict.a11y.increaseQuantity,
                        dec: dict.a11y.decreaseQuantity,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => remove(item.key)}
                      className="text-xs text-fg-subtle transition-colors hover:text-danger"
                    >
                      {dict.remove}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Free shipping progress */}
          <div className="mt-3 rounded-xl bg-surface-2 p-3.5">
            <p className="mb-2 text-xs font-medium text-fg-muted">
              {remaining > 0
                ? dict.freeShippingLeft.replace("{amount}", formatPrice(remaining))
                : dict.freeShippingUnlocked}
            </p>
            <div className="h-1.5 overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-gold transition-all duration-500"
                style={{
                  width: `${Math.min(100, (subtotal / FREE_THRESHOLD) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-border p-3.5">
            <label htmlFor="offer-code" className="text-xs font-medium text-fg-muted">
              Offer code
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="offer-code"
                value={offerCode}
                onChange={(event) => {
                  setOfferCode(event.target.value.toUpperCase());
                  setOfferMessage(null);
                }}
                placeholder="EIDPACK"
                autoComplete="off"
                className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 font-mono text-sm tracking-wide text-fg outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={handleApplyOffer}
                disabled={applying || !offerCode.trim()}
                className="h-10 shrink-0 rounded-lg bg-fg px-4 text-xs font-semibold text-bg transition-opacity disabled:opacity-50"
              >
                {applying ? "Checking…" : "Apply"}
              </button>
            </div>
            {appliedOffer && (
              <p className="mt-2 flex items-center justify-between gap-2 text-xs text-brand">
                <span className="truncate">{appliedOffer.title}</span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedOffer(null);
                    setOfferCode("");
                    setOfferMessage(null);
                  }}
                  className="shrink-0 font-medium underline"
                >
                  Remove
                </button>
              </p>
            )}
            {offerMessage && !appliedOffer && (
              <p role="status" className="mt-2 text-xs text-fg-subtle">
                {offerMessage}
              </p>
            )}
          </div>

          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-fg-muted">{dict.subtotal}</dt>
              <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">{dict.shippingLabel}</dt>
              <dd className="font-medium tabular-nums">
                {shippingFee === 0 ? dict.free : formatPrice(shippingFee)}
              </dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-fg-muted">{appliedOffer?.title ?? "Discount"}</dt>
                <dd className="font-medium tabular-nums text-brand">−{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-base">
              <dt className="font-semibold">{dict.total}</dt>
              <dd className="font-riot-display tracking-[0.02em] tabular-nums">
                {formatPrice(total)}
              </dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-danger/10 px-3 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 flex h-13 w-full items-center justify-center rounded-full bg-brand text-sm font-semibold text-brand-fg transition-all hover:bg-brand-strong active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? dict.placing : dict.placeOrder}
          </button>
          <p className="mt-3 text-center text-xs text-fg-subtle">
            {dict.guarantee.replace("{amount}", formatPrice(FREE_THRESHOLD))}
          </p>
        </div>
      </aside>
    </form>
  );
}
