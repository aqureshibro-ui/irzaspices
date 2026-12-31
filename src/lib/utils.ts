import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge class names with Tailwind conflict resolution. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const PKR = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

/** Format integer PKR amounts: 1250 → "Rs. 1,250" */
export function formatPrice(amount: number): string {
  // Node may emit "PKR 1,250" or "Rs 1,250" (NBSP) depending on ICU — normalize.
  return PKR.format(amount).replace(/^(PKR|Rs)\s*/, "Rs. ");
}

/** WhatsApp link for an order payload. Returns "" when no number is configured. */
export function whatsappLink(number: string | undefined | null, text: string): string {
  const digits = (number ?? "").replace(/\D/g, "");
  if (digits.length < 10) return "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Simple slug check helper. */
export function isSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
