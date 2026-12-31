import { notFound } from "next/navigation";
import {
  getDictionary,
  getLocale,
  hasLocale,
} from "@/lib/i18n/dictionaries";
import { getProduct, getRelatedProducts } from "@/lib/catalog";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductViewTracker } from "@/components/analytics/product-view-tracker";
import { ProductTabs } from "@/components/product/product-tabs";
import { ProductReviews } from "@/components/product/product-reviews";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { RevealGrid } from "@/components/motion/reveal";

import { whatsappLink } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { siteUrl } from "@/lib/seo";
import { productFacts } from "@/lib/content/product-details";

type Params = { lang: string; slug: string };

/**
 * URL-dependent region of the PDP. Rendered inside a <Suspense> boundary by
 * the page so the shared app shell stays instant (Next.js "URL data" rule).
 */
export default async function ProductView({
  params,
}: {
  params: Promise<Params>;
}) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary();
  const locale = await getLocale();
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);

  const localized = <T extends { en: string; ur?: string }>(v: T | null | undefined) =>
    v ? (v[locale as "en" | "ur"] ?? v.en) : null;

  const name = localized(product.name) ?? slug;
  const tagline = localized(product.tagline);
  const description = localized(product.description);
  const origin = localized(product.origin);
  const highlights = (product.highlights ?? [])
    .map((h) => localized(h))
    .filter(Boolean) as string[];
  const categoryName = localized(product.category?.name);
  const base = siteUrl();
  // The purchase panel selects variants[0] by default, so structured data
  // must quote that visible price rather than the 250 g base product price.
  const defaultVariant = product.variants[0];
  const offerPrice = defaultVariant?.price ?? product.price;
  const offerStock = defaultVariant?.stock ?? product.stock;
  const offerLabel = defaultVariant?.label;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
      <ProductViewTracker slug={product.slug} name={name} price={offerPrice} />
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-fg-muted"
      >
        <a href={`/${locale}`} className="transition-colors hover:text-brand">
          {dict.nav.home}
        </a>
        <span aria-hidden>›</span>
        <a href={`/${locale}/shop`} className="transition-colors hover:text-brand">
          {dict.nav.shop}
        </a>
        {categoryName && (
          <>
            <span aria-hidden>›</span>
            <span className="text-fg">{categoryName}</span>
          </>
        )}
        <span aria-hidden>›</span>
        <span className="text-fg" aria-current="page">
          {name}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Gallery (client — image switching) */}
        <ProductGallery
          images={product.images}
          variantImages={product.variantImages ?? {}}
          alt={name}
        />

        {/* Purchase panel (client — variants, qty, add to cart, WhatsApp) */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductPurchase
            product={{
              slug: product.slug,
              name,
              tagline,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              stock: product.stock,
              netWeight: product.netWeight,
              images: product.images,
              origin,
            }}
            variants={product.variants.map((v) => ({
              key: v.key,
              label: localized(v.label) ?? v.key,
              price: v.price,
              stock: v.stock,
            }))}
            variantImages={product.variantImages ?? {}}
            dict={{
              addToCart: dict.product.addToCart,
              added: dict.product.added,
              soldOut: dict.product.soldOut,
              onlyLeft: dict.product.onlyLeft,
              inStock: dict.product.inStock,
              selectWeight: dict.product.selectWeight,
              quantity: dict.product.quantity,
              whatsappOrder: dict.product.whatsappOrder,
              a11y: dict.a11y,
            }}
            locale={locale}
          />
        </div>
      </div>

      {/* Tabs: description / highlights / shipping */}
      <div className="mt-16 border-t border-border pt-10 sm:mt-24">
        <ProductTabs
          dict={{
            description: dict.product.description,
            ingredients: dict.product.ingredients,
            shippingInfo: dict.product.shippingInfo,
          }}
          description={description}
          highlights={highlights}
          origin={origin}
          netWeight={product.netWeight}
          labels={{
            origin: dict.product.origin,
            netWeight: dict.product.netWeight,
          }}
          facts={productFacts(product.slug, locale)}
          factLabels={{
            ingredients: locale === "ur" ? "اجزاء" : "Ingredients",
            usage: locale === "ur" ? "استعمال" : "How to use",
            allergens: locale === "ur" ? "الرجی" : "Allergens",
            storage: locale === "ur" ? "ذخیرہ" : "Storage",
          }}
        />
      </div>

      {/* Reviews */}
      <ProductReviews
        slug={product.slug}
        locale={locale}
        whatsappHref={whatsappLink(
          WHATSAPP_NUMBER,
          `I'd like to share a review of ${name}.`
        )}
      />

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <SectionHeading title={dict.product.related} />
          <RevealGrid
            className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4"
            stagger={0.07}
          >
            {related.map((p, i) => (
              <ProductCard
                key={p.slug}
                product={p}
                locale={locale}
                addToCartLabel={dict.product.addToCart}
                addedLabel={dict.product.added}
                soldOutLabel={dict.product.soldOut}
                index={i}
              />
            ))}
          </RevealGrid>
        </section>
      )}

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name,
            description: description ?? tagline ?? undefined,
            image: product.images.map((i) => `${base}${i}`),
            sku: product.slug,
            ...(product.barcode ? { gtin: product.barcode } : {}),
            brand: { "@type": "Brand", name: "IRZA" },
            ...(categoryName ? { category: categoryName } : {}),
            offers: {
              "@type": "Offer",
              url: `${base}/${locale}/shop/${product.slug}`,
              priceCurrency: "PKR",
              price: offerPrice,
              ...(defaultVariant?.label?.en
                ? { name: `${name} — ${defaultVariant.label.en}` }
                : {}),
              seller: { "@type": "Organization", name: "IRZA" },
              availability:
                offerStock > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingRate: {
                  "@type": "MonetaryAmount",
                  value: "250",
                  currency: "PKR",
                },
                shippingDestination: {
                  "@type": "DefinedRegion",
                  addressCountry: "PK",
                },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: {
                    "@type": "QuantitativeValue",
                    minValue: 1,
                    maxValue: 2,
                    unitCode: "DAY",
                  },
                  transitTime: {
                    "@type": "QuantitativeValue",
                    minValue: 2,
                    maxValue: 5,
                    unitCode: "DAY",
                  },
                },
              },
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "PK",
                returnPolicyCategory:
                  "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 7,
                returnMethod: "https://schema.org/ReturnByMail",
                returnFees: "https://schema.org/FreeReturn",
              },
            },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: dict.nav.home,
                item: `${base}/${locale}`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: dict.nav.shop,
                item: `${base}/${locale}/shop`,
              },
              ...(categoryName
                ? [
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: categoryName,
                      item: `${process.env.SITE_URL ?? "https://irza.pk"}/${locale}/shop?category=${product.category?.slug ?? ""}`,
                    },
                  ]
                : []),
              {
                "@type": "ListItem",
                position: categoryName ? 4 : 3,
                name,
              },
            ],
          }),
        }}
      />
    </div>
  );
}
