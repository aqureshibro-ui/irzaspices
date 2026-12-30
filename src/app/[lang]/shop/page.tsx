import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { getActiveProducts, getCategories } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { OffersStrip } from "@/components/marketing/offers-strip";

export async function generateMetadata({
  searchParams,
}: PageProps<"/[lang]/shop">): Promise<Metadata> {
  const dict = await getDictionary();
  const locale = await getLocale();
  const { q, category } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, 80);
  const categorySlug = Array.isArray(category) ? category[0] : category;
  const categories = await getCategories();
  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : null;
  const categoryName =
    activeCategory?.name?.[locale as "en" | "ur"] ??
    activeCategory?.name?.en ??
    null;

  const title = query
    ? `${dict.nav.shop}: ${query}`
    : categoryName
      ? `${categoryName} — Shop | IRZA Spices`
      : `${dict.nav.shop} — IRZA Spices`;
  const noIndex = Boolean(query);

  const path = `/${locale}/shop${categorySlug ? `?category=${categorySlug}` : ""}`;

  return buildMetadata({
    title,
    description: dict.sections.bestSellersSub,
    path,
    locale,
    noIndex,
  });
}

function GridSkeleton() {
  return (
    <div
      aria-hidden
      className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square rounded-2xl bg-surface-2" />
          <div className="mt-4 h-4 w-3/4 rounded bg-surface-2" />
          <div className="mt-2 h-4 w-1/3 rounded bg-surface-2" />
        </div>
      ))}
    </div>
  );
}

function OffersStripSkeleton() {
  return (
    <div aria-hidden className="mb-8 space-y-3">
      <div className="h-4 w-44 animate-pulse rounded bg-surface-2" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-surface-2/60 px-3 py-4">
            <div className="h-9 w-16 animate-pulse rounded bg-surface-2" />
            <div className="mt-3 h-3 w-24 animate-pulse rounded bg-surface-2" />
            <div className="mt-1.5 h-3 w-32 animate-pulse rounded bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}

type Param = string | string[] | undefined;

const first = (value: Param) => (Array.isArray(value) ? value[0] : value);

type SortKey = "featured" | "price-asc" | "price-desc";

/** Reads searchParams at request time — must sit inside <Suspense>. */
async function ShopBody({
  searchParams,
}: {
  searchParams: Promise<{ category?: Param; q?: Param; sort?: Param }>;
}) {
  const dict = await getDictionary();
  const locale = await getLocale();
  const { category: categorySlug, q: rawQuery, sort: rawSort } =
    await searchParams;

  const [items, categories] = await Promise.all([
    getActiveProducts(),
    getCategories(),
  ]);

  const query = (first(rawQuery) ?? "").trim().slice(0, 80);
  const needle = query.toLocaleLowerCase();

  const sortKey: SortKey =
    first(rawSort) === "price-asc"
      ? "price-asc"
      : first(rawSort) === "price-desc"
        ? "price-desc"
        : "featured";

  const activeCategory =
    typeof categorySlug === "string"
      ? categories.find((c) => c.slug === categorySlug) ?? null
      : null;

  const inCategory = activeCategory
    ? items.filter((p) => p.categoryId === activeCategory.id)
    : items;

  const searched = needle
    ? inCategory.filter((product) => {
        const name = product.name as Record<string, string> | null;
        const tagline = product.tagline as Record<string, string> | null;
        const haystack = [
          name?.en,
          name?.ur,
          tagline?.en,
          tagline?.ur,
          product.slug,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();
        return haystack.includes(needle);
      })
    : inCategory;

  const filtered =
    sortKey === "featured"
      ? searched
      : [...searched].sort((a, b) =>
          sortKey === "price-asc" ? a.price - b.price : b.price - a.price
        );

  /** Shop URL that keeps the current query and sort unless overridden. */
  const shopHref = ({
    category = activeCategory?.slug ?? null,
    q = query,
    sort = sortKey,
  }: {
    category?: string | null;
    q?: string | null;
    sort?: SortKey;
  }) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    if (sort !== "featured") params.set("sort", sort);
    const search = params.toString();
    return `/${locale}/shop${search ? `?${search}` : ""}`;
  };

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "featured", label: dict.shop.featured },
    { key: "price-asc", label: dict.shop.priceAsc },
    { key: "price-desc", label: dict.shop.priceDesc },
  ];

  return (
    <>
      {/* Search + sort */}
      <Reveal className="mb-5 rounded-[4px] border-2 border-fg/85 bg-surface p-3 shadow-[4px_4px_0_0_var(--gold)] sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form
            role="search"
            id="shop-search"
            action={`/${locale}/shop`}
            className="relative w-full scroll-mt-28 sm:max-w-sm"
          >
            {activeCategory && (
              <input
                type="hidden"
                name="category"
                value={activeCategory.slug}
              />
            )}
            {sortKey !== "featured" && (
              <input type="hidden" name="sort" value={sortKey} />
            )}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder={dict.shop.searchPlaceholder}
              aria-label={dict.shop.searchPlaceholder}
              className="h-11 w-full rounded-full border border-border bg-surface ps-11 pe-24 text-sm text-fg transition-colors placeholder:text-fg-subtle focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/25"
            />
            <button
              type="submit"
              className="absolute end-1.5 top-1/2 flex h-8 -translate-y-1/2 items-center rounded-full bg-brand px-4 text-xs font-semibold text-brand-fg transition-colors hover:bg-brand-strong"
            >
              {dict.shop.search}
            </button>
          </form>

          <div className="flex items-center justify-between gap-3 sm:ms-auto">
            <span
              id="shop-sort-label"
              className="font-riot-mono text-[10px] font-medium tracking-[0.16em] text-fg-subtle uppercase"
            >
              {dict.shop.sort}
            </span>
            <div
              role="group"
              aria-labelledby="shop-sort-label"
              className="flex items-center gap-0.5 rounded-full border border-border bg-surface-2 p-1"
            >
              {sortOptions.map((option) => (
                <Link
                  key={option.key}
                  href={shopHref({ sort: option.key })}
                  aria-current={sortKey === option.key ? "page" : undefined}
                  className={cn(
                    "flex h-8 items-center rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors",
                    sortKey === option.key
                      ? "bg-fg text-bg"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* Active filters + result count */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-riot-mono text-[10px] tracking-[0.16em] text-fg-subtle uppercase">
          {filtered.length} {locale === "ur" ? "مصالحے" : "spices"}
        </span>
        {activeCategory && (
          <Link
            href={shopHref({ category: null })}
            className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-fg/20 bg-surface px-3 text-[11px] font-semibold text-fg transition-colors hover:border-danger hover:text-danger"
          >
            {activeCategory.name?.[locale as "en" | "ur"] ??
              activeCategory.name?.en ??
              activeCategory.slug}
            <span aria-hidden className="text-fg-subtle group-hover:text-danger">
              ×
            </span>
            <span className="sr-only">{dict.shop.clear}</span>
          </Link>
        )}
        {query && (
          <Link
            href={shopHref({ q: null })}
            className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-fg/20 bg-surface px-3 text-[11px] font-semibold text-fg transition-colors hover:border-danger hover:text-danger"
          >
            “{query}”
            <span aria-hidden className="text-fg-subtle group-hover:text-danger">
              ×
            </span>
            <span className="sr-only">{dict.shop.clear}</span>
          </Link>
        )}
        {(query || activeCategory || sortKey !== "featured") && (
          <Link
            href={shopHref({ q: null, category: null, sort: "featured" })}
            className="text-[11px] font-medium text-fg-muted underline decoration-fg/25 underline-offset-4 transition-colors hover:text-fg"
          >
            {dict.shop.clear}
          </Link>
        )}
      </div>

      {/* Category filter rail */}
      <Reveal className="mb-6 -mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div className="flex w-max gap-2">
          <Link
            href={shopHref({ category: null })}
            className={cn(
              "flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors",
              !activeCategory
                ? "border-brand bg-brand text-brand-fg"
                : "border-border hover:border-brand hover:text-brand"
            )}
          >
            {dict.sections.viewAll}
            <span className="ms-1.5 text-xs opacity-70">({items.length})</span>
          </Link>
          {categories.map((cat) => {
            const name =
              cat.name?.[locale as "en" | "ur"] ?? cat.name?.en ?? cat.slug;
            const isActive = activeCategory?.slug === cat.slug;
            return (
              <Link
                key={cat.slug}
                href={shopHref({ category: cat.slug })}
                className={cn(
                  "flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors",
                  isActive
                    ? "border-brand bg-brand text-brand-fg"
                    : "border-border hover:border-brand hover:text-brand"
                )}
              >
                {name}
                <span className="ms-1.5 text-xs opacity-70">
                  ({cat.productCount})
                </span>
              </Link>
            );
          })}
        </div>
      </Reveal>

      <p aria-live="polite" className="sr-only">
        {dict.shop.results
          .replace("{count}", String(filtered.length))
          .replace("{query}", query || "")}
      </p>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-[4px] border-2 border-dashed border-fg/25 bg-surface/60 px-6 py-20 text-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            className="h-9 w-9 text-gold"
            aria-hidden
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
            {query
              ? dict.shop.noResults.replace("{query}", query)
              : dict.cart.empty}
          </p>
          <Link
            href={
              query
                ? shopHref({ q: null })
                : shopHref({ category: null, q: null })
            }
            className="rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-strong"
          >
            {query ? dict.shop.clear : dict.sections.viewAll}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {filtered.map((product, i) => (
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
      )}
    </>
  );
}

export default async function ShopPage({
  searchParams,
}: PageProps<"/[lang]/shop">) {
  const dict = await getDictionary();
  const locale = await getLocale();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow={dict.brand.tagline}
        title={dict.nav.shop}
        sub={dict.sections.bestSellersSub}
      />
      <Suspense fallback={<OffersStripSkeleton />}>
        <OffersStrip locale={locale} />
      </Suspense>
      <Suspense fallback={<GridSkeleton />}>
        <ShopBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
