import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import { ArrowUpRight, Copy, MoreHorizontal, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { categories, productVariants, products } from "@/lib/db/schema";
import { deleteProductAction, duplicateProductAction } from "../../../actions";
import { PageHeader } from "../../admin-ui";
import { ProductEditor, type EditorProduct } from "../product-editor";

export const metadata: Metadata = { title: "Edit product" };

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-5 w-24 rounded bg-surface-2" />
      <div className="mt-4 h-10 w-64 rounded-lg bg-surface-2" />
      <div className="mt-7 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="h-[36rem] rounded-2xl bg-surface-2" />
        <div className="h-96 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

async function ProductEditContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await connection();
  const [{ slug }, search] = await Promise.all([params, searchParams]);

  const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  if (!product) notFound();

  const [variants, cats] = await Promise.all([
    db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, product.id))
      .orderBy(asc(productVariants.sortOrder)),
    db.select().from(categories).orderBy(categories.sortOrder),
  ]);

  const name = product.name as { en: string; ur?: string };
  const tagline = product.tagline as { en?: string; ur?: string } | null;
  const description = product.description as { en?: string; ur?: string } | null;

  const editorProduct: EditorProduct = {
    id: product.id,
    title: name.en,
    titleUr: name.ur ?? "",
    tagline: tagline?.en ?? "",
    taglineUr: tagline?.ur ?? "",
    description: description?.en ?? "",
    descriptionUr: description?.ur ?? "",
    slug: product.slug,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    costPerItem: product.costPerItem,
    stock: product.stock,
    sku: product.sku ?? "",
    barcode: product.barcode ?? "",
    status: product.status,
    categoryId: product.categoryId,
    vendor: product.vendor,
    productType: product.productType ?? "",
    tags: (product.tags ?? []) as string[],
    images: (product.images ?? []) as string[],
    featured: product.featured,
    bestseller: product.bestseller,
    trackInventory: product.trackInventory,
    continueSelling: product.continueSelling,
    weightGrams: product.weightGrams,
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    variants: variants.map((variant) => ({
      key: variant.key,
      labelEn: variant.label.en,
      labelUr: variant.label.ur ?? "",
      price: variant.price,
      stock: variant.stock,
      sku: variant.sku ?? "",
    })),
  };

  return (
    <div>
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted hover:text-fg">
        ← All products
      </Link>

      <PageHeader
        eyebrow="Product"
        title={name.en}
        description={
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px] text-fg-subtle">
            <span className="admin-code">/shop/{product.slug}</span>
            <span>·</span>
            <span>{product.vendor}</span>
            <span>·</span>
            <span>{variants.length} variants</span>
          </div>
        }
        actions={
          <>
            <Link
              href={`/en/shop/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="admin-btn admin-btn-ghost"
            >
              View in shop <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <details className="relative">
              <summary className="admin-btn admin-btn-ghost cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <MoreHorizontal className="h-4 w-4" /> More
              </summary>
              <div className="absolute end-0 top-[calc(100%+8px)] z-40 w-64 overflow-hidden rounded-xl border border-border bg-bg-elevated p-1.5 shadow-2xl">
                <form action={duplicateProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-[12px] font-medium text-fg-muted hover:bg-surface-2 hover:text-fg"
                  >
                    <Copy className="h-3.5 w-3.5" /> Duplicate product
                  </button>
                </form>
                <form action={deleteProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-[12px] font-medium text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete product
                  </button>
                </form>
                <p className="px-2.5 pt-1 pb-1.5 text-[9.5px] leading-relaxed text-fg-subtle">
                  Deleting removes the product but keeps historical order snapshots.
                </p>
              </div>
            </details>
          </>
        }
      />

      {search.created && (
        <p className="mt-4 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-[12.5px] font-medium text-brand">
          Product created. Add media and publish it when you&apos;re ready.
        </p>
      )}

      <div className="mt-5">
        <ProductEditor
          product={editorProduct}
          categories={cats.map((category) => ({
            id: category.id,
            name: (category.name as { en: string }).en,
          }))}
        />
      </div>
    </div>
  );
}

export default function AdminProductEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductEditContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
