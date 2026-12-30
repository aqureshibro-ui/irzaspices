import type { Offer } from "@/lib/db/schema";

export type OfferLine = {
  productId?: number;
  price: number;
  quantity: number;
};

export type OfferContext = {
  subtotal: number;
  shippingFee: number;
  lines: OfferLine[];
};

export type OfferResult = {
  discount: number;
  freeShipping: boolean;
  /** Short human label used in confirmation screens. */
  label: string;
};

export function isOfferLive(offer: Offer, now = new Date()): boolean {
  if (offer.status !== "active") return false;
  if (offer.startsAt && offer.startsAt > now) return false;
  if (offer.endsAt && offer.endsAt < now) return false;
  if (offer.usageLimit != null && offer.usedCount >= offer.usageLimit) return false;
  return true;
}

function percentOff(type: string): boolean {
  return type === "percentage" || type === "flash_sale" || type === "first_order" || type === "referral";
}

/**
 * Applies one offer to a cart. Pure and shared by the storefront preview
 * endpoint and the order-creation route so the numbers always match.
 */
export function computeOffer(offer: Offer, context: OfferContext): OfferResult {
  const { subtotal, shippingFee, lines } = context;

  if (subtotal < offer.minSubtotal) {
    return { discount: 0, freeShipping: false, label: "" };
  }

  if (percentOff(offer.type)) {
    const discount = Math.min(subtotal, Math.round((subtotal * offer.value) / 100));
    return { discount, freeShipping: false, label: `${offer.value}% off` };
  }

  if (offer.type === "fixed") {
    return { discount: Math.min(subtotal, offer.value), freeShipping: false, label: `${offer.value} off` };
  }

  if (offer.type === "free_shipping") {
    return { discount: 0, freeShipping: shippingFee > 0, label: "Free delivery" };
  }

  if (offer.type === "bundle") {
    const ids = offer.bundleProductIds;
    if (ids.length < 2 || !offer.bundlePrice) {
      return { discount: 0, freeShipping: false, label: "Bundle" };
    }
    const hasAll = ids.every((id) =>
      lines.some((line) => line.productId === id && line.quantity >= 1)
    );
    if (!hasAll) {
      return { discount: 0, freeShipping: false, label: "Bundle" };
    }
    const partsTotal = ids.reduce((sum, id) => {
      const line = lines.find((item) => item.productId === id);
      return sum + (line?.price ?? 0);
    }, 0);
    const discount = Math.max(0, Math.min(subtotal, partsTotal - offer.bundlePrice));
    return { discount, freeShipping: false, label: "Bundle price" };
  }

  if (offer.type === "bogo") {
    // Buy one get one: the cheapest item with 2+ units becomes free.
    const qualifying = lines.filter((line) => line.quantity >= 2);
    if (qualifying.length === 0) return { discount: 0, freeShipping: false, label: "Buy one get one" };
    const cheapest = Math.min(...qualifying.map((line) => line.price));
    return { discount: Math.min(subtotal, cheapest), freeShipping: false, label: "Buy one get one" };
  }

  // gift / anything else: value is delivered as a product, not a price cut.
  return { discount: 0, freeShipping: false, label: offer.title };
}

/** Picks the best automatic (code-free) offer for a cart. */
export function bestAutomaticOffer(offers: Offer[], context: OfferContext): Offer | null {
  let best: { offer: Offer; score: number } | null = null;
  for (const offer of offers) {
    if (offer.code) continue;
    if (!isOfferLive(offer)) continue;
    const result = computeOffer(offer, context);
    const score = result.discount + (result.freeShipping ? Math.max(1, context.shippingFee) : 0);
    if (score > 0 && (!best || score > best.score)) {
      best = { offer, score };
    }
  }
  return best?.offer ?? null;
}
