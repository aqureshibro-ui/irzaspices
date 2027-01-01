import { describe, expect, it } from "vitest";
import {
  formatOrderCode,
  groupStockDeductions,
  nextOrderCodeFromCodes,
  nextOrderCodeFromMax,
  parseOrderCodeNumber,
  verifyOrderLines,
  type CatalogProduct,
  type CatalogVariant,
  type OrderLineInput,
} from "./order-queries";

function makeProduct(overrides: Partial<CatalogProduct> = {}): CatalogProduct {
  return {
    id: 1,
    slug: "black-pepper",
    status: "active",
    stock: 100,
    price: 500,
    name: { en: "Black Pepper", ur: "کالی مرچ" },
    images: ["/pepper.jpg"],
    variantImages: {},
    ...overrides,
  };
}

function makeVariant(overrides: Partial<CatalogVariant> = {}): CatalogVariant {
  return {
    id: 11,
    productId: 1,
    key: "250g",
    price: 900,
    stock: 20,
    label: { en: "250g" },
    ...overrides,
  };
}

function makeLine(overrides: Partial<OrderLineInput> = {}): OrderLineInput {
  return {
    slug: "black-pepper",
    variantKey: null,
    image: "/client-image.jpg",
    quantity: 2,
    ...overrides,
  };
}

describe("order code helpers", () => {
  it("formats codes with the IRZA- prefix", () => {
    expect(formatOrderCode(1042)).toBe("IRZA-1042");
  });

  it("extracts the numeric suffix the old scan did", () => {
    expect(parseOrderCodeNumber("IRZA-1042")).toBe(1042);
    expect(parseOrderCodeNumber("IRZA-3066")).toBe(3066);
    expect(parseOrderCodeNumber("no-digits")).toBe(0);
  });

  it("starts an empty table at IRZA-1001", () => {
    expect(nextOrderCodeFromCodes([])).toBe("IRZA-1001");
  });

  it("never goes below the 1000 floor", () => {
    expect(nextOrderCodeFromCodes(["IRZA-12", "IRZA-999"])).toBe("IRZA-1001");
  });

  it("uses the highest numeric suffix, not lexicographic order", () => {
    // Lexicographic MAX would wrongly pick IRZA-9999 over IRZA-10000.
    expect(
      nextOrderCodeFromCodes(["IRZA-9999", "IRZA-10000", "IRZA-1042"]),
    ).toBe("IRZA-10001");
  });

  it("ignores codes without a finite number", () => {
    expect(nextOrderCodeFromCodes(["IRZA-ABC", "IRZA-2050"])).toBe("IRZA-2051");
  });

  it("builds the next code from a SQL max aggregate", () => {
    expect(nextOrderCodeFromMax(null)).toBe("IRZA-1001");
    expect(nextOrderCodeFromMax(undefined)).toBe("IRZA-1001");
    expect(nextOrderCodeFromMax(0)).toBe("IRZA-1001");
    expect(nextOrderCodeFromMax(500)).toBe("IRZA-1001");
    expect(nextOrderCodeFromMax(3066)).toBe("IRZA-3067");
  });
});

describe("verifyOrderLines", () => {
  it("maps a simple product line and computes totals", () => {
    const result = verifyOrderLines([makeLine()], [makeProduct()], []);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.subtotal).toBe(1000);
    expect(result.lines).toHaveLength(1);
    const line = result.lines[0]!;
    expect(line).toMatchObject({
      productId: 1,
      variantId: null,
      slug: "black-pepper",
      unitPrice: 500,
      quantity: 2,
      lineTotal: 1000,
      variantKey: null,
      variantLabel: null,
      image: "/pepper.jpg",
    });
    expect(line.name).toEqual({ en: "Black Pepper", ur: "کالی مرچ" });
  });

  it("falls back to the client image when the product has no images", () => {
    const result = verifyOrderLines(
      [makeLine()],
      [makeProduct({ images: [] })],
      [],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0]!.image).toBe("/client-image.jpg");
  });

  it("uses the variant price, label, id and variant image when present", () => {
    const product = makeProduct({
      variantImages: { "250g": ["/variant-shot.jpg"] },
    });
    const result = verifyOrderLines(
      [makeLine({ variantKey: "250g", quantity: 1 })],
      [product],
      [makeVariant()],
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const line = result.lines[0]!;
    expect(line.variantId).toBe(11);
    expect(line.unitPrice).toBe(900);
    expect(line.lineTotal).toBe(900);
    expect(line.variantLabel).toEqual({ en: "250g" });
    expect(line.image).toBe("/variant-shot.jpg");
  });

  it("falls back to the product price when the variant has no override", () => {
    const result = verifyOrderLines(
      [makeLine({ variantKey: "250g" })],
      [makeProduct()],
      [makeVariant({ price: null })],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0]!.unitPrice).toBe(500);
  });

  it("silently ignores an unknown variant key and uses the product", () => {
    const result = verifyOrderLines(
      [makeLine({ variantKey: "1kg" })],
      [makeProduct()],
      [makeVariant()],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const line = result.lines[0]!;
    expect(line.variantId).toBeNull();
    expect(line.variantLabel).toBeNull();
    expect(line.unitPrice).toBe(500);
  });

  it("returns the exact 409 for a missing product", () => {
    const result = verifyOrderLines(
      [makeLine({ slug: "ghost" })],
      [makeProduct()],
      [],
    );
    expect(result).toEqual({
      ok: false,
      status: 409,
      error: "Product not available: ghost",
    });
  });

  it("treats inactive products as unavailable", () => {
    const result = verifyOrderLines(
      [makeLine()],
      [makeProduct({ status: "draft" })],
      [],
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.status).toBe(409);
    expect(result.error).toBe("Product not available: black-pepper");
  });

  it("returns the exact product stock error", () => {
    const result = verifyOrderLines(
      [makeLine({ quantity: 5 })],
      [makeProduct({ stock: 3 })],
      [],
    );
    expect(result).toEqual({
      ok: false,
      status: 409,
      error: "Insufficient stock for black-pepper",
    });
  });

  it("returns the exact variant stock error", () => {
    const result = verifyOrderLines(
      [makeLine({ variantKey: "250g", quantity: 2 })],
      [makeProduct({ stock: 100 })],
      [makeVariant({ stock: 1 })],
    );
    expect(result).toEqual({
      ok: false,
      status: 409,
      error: "Only 1 × 250g of black-pepper left",
    });
  });

  it("checks lines in order and reports the first failing one", () => {
    const result = verifyOrderLines(
      [
        makeLine({ slug: "black-pepper" }),
        makeLine({ slug: "missing-one" }),
        makeLine({ slug: "missing-two" }),
      ],
      [makeProduct()],
      [],
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBe("Product not available: missing-one");
  });

  it("sums line totals into the subtotal", () => {
    const result = verifyOrderLines(
      [
        makeLine({ quantity: 2 }), // 1000
        makeLine({ quantity: 1, variantKey: "250g" }), // 900
      ],
      [makeProduct()],
      [makeVariant()],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.subtotal).toBe(1900);
  });
});

describe("groupStockDeductions", () => {
  it("sums quantities per product and variant id", () => {
    const grouped = groupStockDeductions([
      { productId: 1, variantId: 10, quantity: 2 },
      { productId: 1, variantId: 11, quantity: 3 },
      { productId: 2, variantId: null, quantity: 1 },
      { productId: 1, variantId: 10, quantity: 4 },
    ]);

    expect(grouped.products).toEqual([
      { id: 1, quantity: 9 },
      { id: 2, quantity: 1 },
    ]);
    expect(grouped.variants).toEqual([
      { id: 10, quantity: 6 },
      { id: 11, quantity: 3 },
    ]);
  });

  it("skips lines without a product id, including their variant", () => {
    const grouped = groupStockDeductions([
      { productId: null, variantId: 99, quantity: 5 },
      { productId: 3, variantId: null, quantity: 2 },
    ]);
    expect(grouped.products).toEqual([{ id: 3, quantity: 2 }]);
    expect(grouped.variants).toEqual([]);
  });

  it("returns empty arrays for no lines", () => {
    expect(groupStockDeductions([])).toEqual({ products: [], variants: [] });
  });
});
