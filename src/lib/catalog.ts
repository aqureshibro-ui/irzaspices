import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { eq, and, desc, asc, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  products,
  categories,
  productVariants,
  type Product,
  type Category,
  type ProductVariant,
} from "@/lib/db/schema";

export type ProductWithVariants = Product & {
  variants: ProductVariant[];
  category: Category | null;
};

export type CategoryWithCount = Category & { productCount: number };

/** Active product list for shop pages. Cached for 5 minutes. */
export async function getActiveProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return db
    .select()
    .from(products)
    .where(eq(products.status, "active"))
    .orderBy(asc(products.bestseller), asc(products.name));
}

/** Homepage: bestsellers first, then featured. */
export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const all = await db
    .select()
    .from(products)
    .where(eq(products.status, "active"))
    .orderBy(desc(products.bestseller), desc(products.featured));
  return all.slice(0, limit);
}

/** Single product by slug, with variants + category. */
export async function getProduct(slug: string): Promise<ProductWithVariants | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product:${slug}`);
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "active")))
    .limit(1);
  if (!product) return null;

  // Variants and category are independent — fetch them in parallel.
  const [variants, category] = await Promise.all([
    db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, product.id))
      .orderBy(asc(productVariants.sortOrder)),
    product.categoryId
      ? db
          .select()
          .from(categories)
          .where(eq(categories.id, product.categoryId))
          .limit(1)
          .then((rows) => rows[0] ?? null)
      : Promise.resolve(null),
  ]);

  return { ...product, variants, category };
}

/** Related products (same category, falling back to bestsellers). */
export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const all = await db
    .select()
    .from(products)
    .where(eq(products.status, "active"));

  const sameCategory = product.categoryId
    ? all.filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    : [];

  const others = all.filter(
    (p) => p.id !== product.id && !sameCategory.some((s) => s.id === p.id)
  );

  return [...sameCategory, ...others]
    .sort((a, b) => Number(b.bestseller) - Number(a.bestseller))
    .slice(0, limit);
}

export async function getCategories(): Promise<CategoryWithCount[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  const cats = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.sortOrder));

  const all = await db
    .select({ id: products.id, categoryId: products.categoryId, status: products.status })
    .from(products)
    .where(eq(products.status, "active"));

  return cats.map((c) => ({
    ...c,
    productCount: all.filter((p) => p.categoryId === c.id).length,
  }));
}

export async function getCategory(slug: string): Promise<Category | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  const [cat] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  return cat ?? null;
}

/** Products in a category. */
export async function getProductsByCategory(
  categoryId: number
): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return db
    .select()
    .from(products)
    .where(and(eq(products.categoryId, categoryId), eq(products.status, "active")))
    .orderBy(desc(products.bestseller));
}

/** Warm the cache with several slugs at once (used by generateStaticParams). */
export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const rows = await db
    .select({ slug: products.slug })
    .from(products)
    .where(eq(products.status, "active"));
  return rows.map((r) => r.slug);
}

export { inArray };
export type { Product, Category, ProductVariant };
