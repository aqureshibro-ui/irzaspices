import type { Metadata } from "next";
import { Suspense } from "react";
import { hasLocale } from "@/lib/i18n/dictionaries";
import { getProduct, getProductSlugs } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import ProductView from "./product-view";

type Params = { lang: string; slug: string };

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const product = await getProduct(slug);
  if (!product) return {};
  const locale = lang as "en" | "ur";
  const name = product.name?.[locale] ?? product.name?.en ?? slug;
  const localizedDesc = product.tagline?.[locale] ?? product.tagline?.en ?? "";
  const desc =
    locale === "ur"
      ? localizedDesc
      : product.seoDescription ?? localizedDesc;
  const title =
    locale === "ur"
      ? `${name} — IRZA مصالحے | خالص گھریلو مصالحہ`
      : product.seoTitle
        ? `${product.seoTitle} | Pure Homemade`
        : `${name} — IRZA Spices | Pure Homemade`;
  const image = product.images?.[0];
  return buildMetadata({
    title,
    description: desc,
    path: `/${locale}/shop/${slug}`,
    locale,
    image,
    type: "product",
  });
}

/** Skeleton shown while the URL-dependent product region streams in. */
function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] animate-pulse px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
      <div className="mb-6 h-3 w-56 rounded bg-surface-2" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-square rounded-3xl bg-surface-2" />
        <div className="space-y-4">
          <div className="h-4 w-24 rounded bg-surface-2" />
          <div className="h-12 w-3/4 rounded bg-surface-2" />
          <div className="h-6 w-32 rounded bg-surface-2" />
          <div className="h-24 w-full rounded-2xl bg-surface-2" />
          <div className="h-14 w-full rounded-full bg-surface-2" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({
  params,
}: PageProps<"/[lang]/shop/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  );
}
