/**
 * Pure data-shaping and verification helpers for the COD order flow.
 *
 * This module intentionally has no database or Next.js imports: every function
 * here is deterministic and unit-testable without a database. The route handler
 * is responsible for fetching the catalog rows and issuing the writes; the
 * rules for turning those rows into verified order lines live here so the
 * exact behaviour (fallbacks, error precedence, quantity grouping) is shared
 * and tested.
 */
import type { Localized } from "@/lib/db/schema";

/** Every generated order code starts with this prefix, e.g. "IRZA-1042". */
export const ORDER_CODE_PREFIX = "IRZA-";

/**
 * Legacy floor for the numeric sequence. The original generator seeded its
 * running maximum at 1000, so an empty/legacy table still starts at IRZA-1001.
 */
export const ORDER_CODE_FLOOR = 1000;

/** Format a numeric sequence as the customer-facing order code. */
export function formatOrderCode(sequence: number): string {
  return `${ORDER_CODE_PREFIX}${sequence}`;
}

/**
 * Extract the numeric suffix of an order code using the exact rule the
 * original full-table scan used: drop every non-digit character and parse the
 * remainder. Codes without digits parse to 0 (the finite check in
 * {@link nextOrderCodeFromCodes} then leaves the floor untouched).
 */
export function parseOrderCodeNumber(code: string): number {
  const value = Number(code.replace(/\D/g, ""));
  return Number.isFinite(value) ? value : 0;
}

/**
 * Pure reference implementation of the old code generator: scan the numeric
 * suffixes of all existing codes, keep the highest (never below the floor),
 * and return the next code. The route uses a SQL aggregate instead of loading
 * every order; this stays as the tested source of truth for the rule.
 */
export function nextOrderCodeFromCodes(codes: readonly string[]): string {
  let max = ORDER_CODE_FLOOR;
  for (const code of codes) {
    const value = parseOrderCodeNumber(code);
    if (Number.isFinite(value) && value > max) max = value;
  }
  return formatOrderCode(max + 1);
}

/**
 * Build the next code from the maximum numeric suffix returned by the SQL
 * aggregate. Mirrors the floor/finite handling of the scan-based version.
 */
export function nextOrderCodeFromMax(maxSuffix: number | null | undefined): string {
  const max =
    typeof maxSuffix === "number" && Number.isFinite(maxSuffix) && maxSuffix > ORDER_CODE_FLOOR
      ? maxSuffix
      : ORDER_CODE_FLOOR;
  return formatOrderCode(max + 1);
}

/** The subset of a parsed checkout line that verification actually reads. */
export interface OrderLineInput {
  slug: string;
  variantKey: string | null;
  image: string;
  quantity: number;
}

/** Catalog product fields used while verifying an order. */
export interface CatalogProduct {
  id: number;
  slug: string;
  status: string;
  stock: number;
  price: number;
  name: Localized;
  images: string[];
  variantImages?: Record<string, string[]> | null;
}

/** Catalog variant fields used while verifying an order. */
export interface CatalogVariant {
  id: number;
  productId: number;
  key: string;
  price: number | null;
  stock: number;
  label: Localized;
}

/** A checkout line after server-side price/stock verification. */
export interface VerifiedOrderLine {
  productId: number;
  variantId: number | null;
  slug: string;
  name: Localized;
  image: string;
  variantKey: string | null;
  variantLabel: { en: string } | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type VerifyLinesResult =
  | { ok: true; lines: VerifiedOrderLine[]; subtotal: number }
  | { ok: false; status: 409; error: string };

/**
 * Verify every cart line against pre-fetched catalog rows.
 *
 * The products/variants are batch-loaded by the caller (at most two queries);
 * this function only builds lookup maps and replays the original per-line
 * rules **in input order**, so the first failing line produces the same 409
 * response as the old serial loop:
 *
 * - missing/inactive product -> "Product not available: <slug>"
 * - insufficient product stock -> "Insufficient stock for <slug>"
 * - unknown variant key -> silently fall back to the product (no error)
 * - insufficient variant stock -> the variant-specific message
 */
export function verifyOrderLines(
  lines: readonly OrderLineInput[],
  products: readonly CatalogProduct[],
  variants: readonly CatalogVariant[],
): VerifyLinesResult {
  const productBySlug = new Map<string, CatalogProduct>();
  for (const product of products) {
    productBySlug.set(product.slug, product);
  }

  const variantsByProduct = new Map<number, Map<string, CatalogVariant>>();
  for (const variant of variants) {
    let byKey = variantsByProduct.get(variant.productId);
    if (!byKey) {
      byKey = new Map<string, CatalogVariant>();
      variantsByProduct.set(variant.productId, byKey);
    }
    byKey.set(variant.key, variant);
  }

  const verified: VerifiedOrderLine[] = [];
  let subtotal = 0;

  for (const line of lines) {
    const product = productBySlug.get(line.slug);

    if (!product || product.status !== "active") {
      return { ok: false, status: 409, error: `Product not available: ${line.slug}` };
    }
    if (product.stock < line.quantity) {
      return { ok: false, status: 409, error: `Insufficient stock for ${line.slug}` };
    }

    let unitPrice = product.price;
    let variantLabel: { en: string } | null = null;
    let variantId: number | null = null;

    if (line.variantKey) {
      const variant = variantsByProduct.get(product.id)?.get(line.variantKey);
      if (variant) {
        unitPrice = variant.price ?? product.price;
        variantLabel = { en: variant.label.en };
        variantId = variant.id;
        if (variant.stock < line.quantity) {
          return {
            ok: false,
            status: 409,
            error: `Only ${variant.stock} × ${line.variantKey} of ${line.slug} left`,
          };
        }
      }
    }

    const lineTotal = unitPrice * line.quantity;
    subtotal += lineTotal;

    const variantShot = line.variantKey
      ? (product.variantImages?.[line.variantKey]?.[0] ?? null)
      : null;

    verified.push({
      productId: product.id,
      variantId,
      slug: product.slug,
      name: product.name,
      image: variantShot ?? product.images[0] ?? line.image,
      variantKey: line.variantKey,
      variantLabel,
      unitPrice,
      quantity: line.quantity,
      lineTotal,
    });
  }

  return { ok: true, lines: verified, subtotal };
}

export interface StockDeduction {
  id: number;
  quantity: number;
}

export interface GroupedStockDeductions {
  /** One summed deduction per distinct product id. */
  products: StockDeduction[];
  /** One summed deduction per distinct variant id. */
  variants: StockDeduction[];
}

/**
 * Collapse per-line stock decrements into one total per product/variant id.
 *
 * Quantities for repeated ids (e.g. several cart lines for the same product,
 * or the same variant reached twice) are summed, so the route can issue a
 * single atomic `stock - total` update per id instead of one per line.
 *
 * Lines without a product id are skipped entirely — matching the original
 * loop's `continue`, which also skipped that line's variant decrement.
 */
export function groupStockDeductions(
  lines: readonly {
    productId: number | null;
    variantId: number | null;
    quantity: number;
  }[],
): GroupedStockDeductions {
  const productQuantity = new Map<number, number>();
  const variantQuantity = new Map<number, number>();

  for (const line of lines) {
    if (line.productId == null) continue;

    productQuantity.set(
      line.productId,
      (productQuantity.get(line.productId) ?? 0) + line.quantity,
    );

    if (line.variantId != null) {
      variantQuantity.set(
        line.variantId,
        (variantQuantity.get(line.variantId) ?? 0) + line.quantity,
      );
    }
  }

  return {
    products: [...productQuantity].map(([id, quantity]) => ({ id, quantity })),
    variants: [...variantQuantity].map(([id, quantity]) => ({ id, quantity })),
  };
}
