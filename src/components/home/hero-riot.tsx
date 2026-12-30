import { getActiveProducts } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/dictionaries";
import { HeroRiotClient } from "./hero-riot-client";

/**
 * Hero cut-outs: the studio shots carry a pure white ground. The hero cards
 * rotate, and a transformed ancestor isolates `mix-blend-mode`, so the ground
 * is knocked out ahead of time into a transparent PNG instead
 * (see `.audit/_cutout.py`).
 */
function heroCutout(src: string): string {
  const match = src.match(/^\/products\/(([a-z0-9-]+)-studio)\.jpg$/);
  return match ? `/products/cutout/${match[1]}.webp` : src;
}

export type HeroItem = {
  slug: string;
  name: string;
  price: string;
  note: string;
  image: string;
};

/**
 * Hero clone of a bold editorial storefront: script line over condensed caps,
 * a floating bean field, hard-shadow buttons and a three-bag carousel.
 * Products come from the live catalogue; the copy is ours.
 */
export async function HeroRiot({ locale }: { locale: Locale }) {
  const products = await getActiveProducts();
  const items: HeroItem[] = products.slice(0, 6).map((product) => ({
    slug: product.slug,
    name: product.name[locale] ?? product.name.en,
    price: new Intl.NumberFormat("en-PK").format(product.price),
    note: product.tagline ? (product.tagline[locale] ?? product.tagline.en) : "",
    image: heroCutout(product.images[0] ?? "/products/garam-masala-studio.jpg"),
  }));

  if (items.length === 0) return null;

  return <HeroRiotClient locale={locale} items={items} />;
}
