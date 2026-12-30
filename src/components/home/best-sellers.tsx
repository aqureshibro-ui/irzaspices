import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading, ArrowLink } from "@/components/ui/section-heading";

/** Best sellers grid on the homepage. */
export async function BestSellers({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const items = await getFeaturedProducts(8);

  if (items.length === 0) return null;

  return (
    <section id="best-sellers" className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        script={locale === "ur" ? "دوبارہ منگوانے والی فہرست" : "The reorder list"}
        eyebrow={dict.brand.tagline}
        title={dict.sections.bestSellers}
        sub={dict.sections.bestSellersSub}
        action={<ArrowLink href={`/${locale}/shop`}>{dict.sections.viewAll}</ArrowLink>}
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
        {items.map((product, i) => (
          <ProductCard
            key={product.slug}
            product={product}
            locale={locale}
            addToCartLabel={dict.product.addToCart}
            addedLabel={dict.product.added}
            soldOutLabel={dict.product.soldOut}
            priority={i < 4}
            index={i}
          />
        ))}
      </div>
    </section>
  );
}
