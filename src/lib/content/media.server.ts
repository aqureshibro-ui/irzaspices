import { existsSync } from "node:fs";
import { join } from "node:path";
import { GENERATED, GENERATED_PRODUCTS, PRODUCT_FALLBACK } from "./media";

/**
 * Server-side media resolution.
 *
 * Generated cinematic photography is optional: every slot falls back to the
 * existing `public/products` assets, so the site never renders a broken image
 * if a generation job fails or has not run yet.
 *
 * Import this only from server components. Client components receive the
 * resolved path as a prop (see `Hero`), never this module.
 */

const has = (publicPath: string) =>
  existsSync(join(process.cwd(), "public", publicPath.replace(/^\//, "")));

const pick = (candidate: string, fallback: string) =>
  has(candidate) ? candidate : fallback;

/** Hero artwork: cinematic spread if generated, else the collection still. */
export const HERO_IMAGE = pick(GENERATED.hero, PRODUCT_FALLBACK);

/** Optional texture macro, used behind dark editorial bands. */
export const TEXTURE_IMAGE = pick(
  GENERATED.texture,
  "/products/red-chilli-powder-macro.jpg",
);

/** Farm-to-kitchen documentary still, used by the story chapter. */
export const FARM_IMAGE = pick(GENERATED.farm, PRODUCT_FALLBACK);

/**
 * Upgrade a product image to its generated counterpart when one exists.
 * Accepts `/products/<slug>-studio.jpg` or `-macro.jpg` and returns the
 * generated file for known slugs, or the original path untouched.
 */
export function upgradeProductImage(src: string): string {
  const match = src.match(/\/products\/([a-z0-9-]+?)-(?:studio|macro)\.(?:jpg|png)$/);
  if (!match) return src;
  const candidate = GENERATED_PRODUCTS[match[1]];
  if (!candidate) return src;
  return pick(candidate, src);
}
