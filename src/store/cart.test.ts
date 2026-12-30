import { beforeEach, describe, expect, it } from "vitest";
import { selectCount, selectSubtotal, useCart, type CartItem } from "./cart";

const item = (overrides: Partial<CartItem> = {}): Omit<CartItem, "quantity"> => ({
  key: "black-pepper:250g",
  slug: "black-pepper",
  name: "Black Pepper",
  image: "/products/black-pepper.png",
  variantKey: "250g",
  variantLabel: "250g",
  price: 785,
  ...overrides,
});

describe("cart store", () => {
  beforeEach(() => {
    useCart.getState().clear();
    useCart.getState().close();
  });

  it("adds an item and opens the drawer", () => {
    useCart.getState().add(item());
    const { items, isOpen } = useCart.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);
    expect(isOpen).toBe(true);
  });

  it("merges quantities for the same product+variant key", () => {
    useCart.getState().add(item(), 2);
    useCart.getState().add(item(), 3);
    const { items } = useCart.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(5);
  });

  it("treats different variants as separate lines", () => {
    useCart.getState().add(item());
    useCart.getState().add(item({ key: "black-pepper:500g", variantKey: "500g" }));
    expect(useCart.getState().items).toHaveLength(2);
  });

  it("caps quantity at 99", () => {
    useCart.getState().add(item(), 98);
    useCart.getState().add(item(), 10);
    expect(useCart.getState().items[0].quantity).toBe(99);
  });

  it("removes a line by key", () => {
    useCart.getState().add(item());
    useCart.getState().add(item({ key: "turmeric-powder:250g", slug: "turmeric-powder" }));
    useCart.getState().remove("black-pepper:250g");
    const { items } = useCart.getState();
    expect(items).toHaveLength(1);
    expect(items[0].slug).toBe("turmeric-powder");
  });

  it("setQuantity removes the line at 0 and clamps above 99", () => {
    useCart.getState().add(item(), 5);
    useCart.getState().setQuantity("black-pepper:250g", 0);
    expect(useCart.getState().items).toHaveLength(0);

    useCart.getState().add(item(), 5);
    useCart.getState().setQuantity("black-pepper:250g", 500);
    expect(useCart.getState().items[0].quantity).toBe(99);
  });

  it("clear empties the cart", () => {
    useCart.getState().add(item());
    useCart.getState().clear();
    expect(useCart.getState().items).toHaveLength(0);
  });

  it("toggle flips drawer state", () => {
    useCart.getState().toggle();
    expect(useCart.getState().isOpen).toBe(true);
    useCart.getState().toggle();
    expect(useCart.getState().isOpen).toBe(false);
  });
});

describe("selectors", () => {
  const items: CartItem[] = [
    { ...item(), quantity: 2 },
    { ...item({ key: "turmeric-powder:250g", price: 500 }), quantity: 3 },
  ];

  it("counts total units", () => {
    expect(selectCount(items)).toBe(5);
  });

  it("sums line totals", () => {
    expect(selectSubtotal(items)).toBe(785 * 2 + 500 * 3);
  });

  it("returns 0 for an empty cart", () => {
    expect(selectCount([])).toBe(0);
    expect(selectSubtotal([])).toBe(0);
  });
});
