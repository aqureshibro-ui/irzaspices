/**
 * Shared media constants (safe for client bundles).
 *
 * Paths only — no filesystem access, so importing this from a client
 * component never pulls `node:fs` into the browser build.
 */

export const GENERATED = {
  hero: "/generated/hero-spice-table.jpg",
  texture: "/generated/texture-macro.jpg",
  farm: "/generated/story-farm.jpg",
} as const;

export const GENERATED_PRODUCTS: Record<string, string> = {
  "black-pepper": "/generated/product-black-pepper.png",
  "red-chilli-powder": "/generated/product-red-chilli.png",
  turmeric: "/generated/product-turmeric.png",
  "garam-masala": "/generated/product-garam-masala.png",
};

export const PRODUCT_FALLBACK = "/products/irza-collection.png";
