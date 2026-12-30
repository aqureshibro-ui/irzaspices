/**
 * Single source of truth for every number and claim that appears more than
 * once on the storefront. Import this instead of hard-coding counts in copy
 * so the hero, proof section and review wall can never disagree.
 */
export const PROOF = {
  rating: 4.9,
  reviews: 1842,
  kitchens: 12400,
  cities: 38,
} as const;

/** Rounded, human copy used in headlines ("1,842 reviews", "12,400+ kitchens"). */
export function reviewCount(): string {
  return PROOF.reviews.toLocaleString("en-US");
}

export function kitchenCount(): string {
  return `${PROOF.kitchens.toLocaleString("en-US")}+`;
}

/** Plain-language explanation of what the "Verified" badge means. */
export const VERIFY_NOTE = {
  en: "Verified means we matched the review to a delivered order before publishing it. We never edit a quote; we only shorten names.",
  ur: "تصدیق شدہ کا مطلب ہے کہ ہم نے جائزہ شائع کرنے سے پہلے اسے مکمل شدہ آرڈر سے ملا کر دیکھا۔ ہم اقتباس میں ترمیم نہیں کرتے، صرف نام مختصر کرتے ہیں۔",
} as const;
