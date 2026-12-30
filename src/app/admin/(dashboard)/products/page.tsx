import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { asc, eq, getTableColumns, sql } from "drizzle-orm";
import { Package, PackagePlus, SlidersHorizontal } from "lucide-react";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import { bulkProductAction } from "../../actions";
import {
  AdminSearch,
  AdminTabs,
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Pagination,
  ProductStatusBadge,
  buildAdminHref,
  formatDate,
} from "../admin-ui";
import { SelectAllProducts } from "./select-all-products";

export const metadata: Metadata = { title: "Products" };

type Search = {
  tab?: string;
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
};

const PAGE_SIZE = 25;

const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "draft", label: "Draft" },
  { key: "archived", label: "Archived" },
  { key: "low", label: "Low stock" },
] as const;

function ProductsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-9 w-48 rounded-lg bg-surface-2" />
      <div className="mt-3 h-4 w-72 rounded bg-surface-2" />
      <div className="mt-6 h-10 w-full rounded-lg bg-surface-2" />
      <div className="mt-4 h-96 rounded-2xl bg-surface-2" />
    </div>
  );
}

async function ProductsContent({ searchParams }: { searchParams: Promise<Search> }) {
  await connection();
  const params = await searchParams;
  const tab = TABS.find((item) => item.key === params.tab)?.key ?? "all";
  const query = (params.q ?? "").trim().toLowerCase();
  const categoryFilter = params.category ?? "all";
  const sort = params.sort ?? "title";
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const [rows, cats] = await Promise.all([
    db
      .select({
        ...getTableColumns(products),
        categoryName: categories.name,
        variantCount: sql<number>`(select count(*) from product_variants where product_id = ${products.id})`,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(products.name)),
    db.select().from(categories).orderBy(categories.sortOrder),
  ]);

  const counts = {
    all: rows.length,
    active: rows.filter((row) => row.status === "active").length,
    draft: rows.filter((row) => row.status === "draft").length,
    archived: rows.filter((row) => row.status === "archived").length,
    low: rows.filter((row) => row.stock <= 15 && row.status === "active").length,
  };

  const filtered = rows
    .filter((row) => {
      if (tab === "all") return true;
      if (tab === "low") return row.stock <= 15 && row.status === "active";
      return row.status === tab;
    })
    .filter((row) => {
      if (!query) return true;
      return [
        (row.name as { en?: string }).en ?? "",
        row.slug,
        row.sku ?? "",
        row.vendor,
        row.productType ?? "",
        (row.tags ?? []).join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    })
    .filter((row) => categoryFilter === "all" || String(row.categoryId) === categoryFilter);

  filtered.sort((a, b) => {
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "stock-asc") return a.stock - b.stock;
    if (sort === "newest") return b.createdAt.getTime() - a.createdAt.getTime();
    return ((a.name as { en?: string }).en ?? "").localeCompare((b.name as { en?: string }).en ?? "");
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description={
          <>
            {counts.active} active · {counts.draft} drafts · {counts.low} low stock · {cats.length} categories
          </>
        }
        actions={
          <>
            <Link href="/admin/products?tab=low" className="admin-btn admin-btn-ghost">
              <SlidersHorizontal className="h-4 w-4" /> Inventory alerts
            </Link>
            <Link href="/admin/products/new" className="admin-btn admin-btn-primary">
              <PackagePlus className="h-4 w-4" /> Add product
            </Link>
          </>
        }
      />

      <div className="mt-6">
        <AdminTabs
          items={TABS.map((item) => ({ key: item.key, label: item.label, count: counts[item.key] }))}
          active={tab}
          basePath="/admin/products"
          params={{ q: params.q, category: params.category, sort: params.sort }}
        />
      </div>

      <Card padded={false} className="mt-4 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="w-full lg:max-w-sm">
            <AdminSearch
              action="/admin/products"
              query={params.q}
              placeholder="Search title, SKU, vendor, tag…"
              params={{
                tab: tab === "all" ? undefined : tab,
                category: categoryFilter === "all" ? undefined : categoryFilter,
                sort: sort === "title" ? undefined : sort,
              }}
            />
          </div>
          <form action="/admin/products" method="GET" className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="tab" value={tab} />
            {params.q && <input type="hidden" name="q" value={params.q} />}
            <select name="category" defaultValue={categoryFilter} className="admin-select h-9 w-auto min-w-36 text-xs" aria-label="Category">
              <option value="all">All categories</option>
              {cats.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {(cat.name as { en?: string }).en}
                </option>
              ))}
            </select>
            <select name="sort" defaultValue={sort} className="admin-select h-9 w-auto min-w-32 text-xs" aria-label="Sort products">
              <option value="title">Title A–Z</option>
              <option value="newest">Newest first</option>
              <option value="price-desc">Highest price</option>
              <option value="price-asc">Lowest price</option>
              <option value="stock-asc">Lowest stock</option>
            </select>
            <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
              Apply
            </button>
            {(categoryFilter !== "all" || sort !== "title") && (
              <Link
                href={buildAdminHref("/admin/products", { tab: tab === "all" ? undefined : tab, q: params.q })}
                className="text-[11px] text-fg-subtle hover:text-fg"
              >
                Reset
              </Link>
            )}
          </form>
        </div>

        <form id="bulk-products" action={bulkProductAction}></form>
        {visible.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-2/40 px-4 py-2.5">
            <span className="text-[11px] text-fg-subtle">With selected:</span>
            {[
              { value: "active", label: "Set active" },
              { value: "draft", label: "Set draft" },
              { value: "archived", label: "Archive" },
              { value: "delete", label: "Delete" },
            ].map((action) => (
              <button
                key={action.value}
                type="submit"
                form="bulk-products"
                name="action"
                value={action.value}
                className={`rounded-md border border-border bg-bg-elevated px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  action.value === "delete"
                    ? "text-danger hover:border-danger/40 hover:bg-danger/10"
                    : "text-fg-muted hover:border-brand/40 hover:text-fg"
                }`}
              >
                {action.label}
              </button>
            ))}
            <span className="ms-auto text-[10.5px] text-fg-subtle">
              {filtered.length} of {rows.length} products
            </span>
          </div>
        )}

        {visible.length === 0 ? (
          <EmptyState
            icon={<Package className="h-5 w-5" />}
            title="No products match this view"
            description="Try another search, category or status. New products start as drafts until you publish them."
            action={
              <Link href="/admin/products/new" className="admin-btn admin-btn-primary admin-btn-sm">
                Add product
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="w-9">
                    <SelectAllProducts formId="bulk-products" />
                  </th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Inventory</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Vendor</th>
                  <th className="text-end">Price</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => {
                  const name = (product.name as { en?: string }).en ?? product.slug;
                  const image = (product.images as string[])[0];
                  return (
                    <tr key={product.id}>
                      <td>
                        <input
                          type="checkbox"
                          name="ids"
                          value={product.id}
                          form="bulk-products"
                          aria-label={`Select ${name}`}
                          className="admin-checkbox"
                        />
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="admin-thumb flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border">
                            {image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={image} alt="" className="h-full w-full object-contain p-0.5" />
                            ) : (
                              <Package className="h-4 w-4 text-[#8a7a5d]" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/products/${product.slug}`} className="block max-w-[18rem] truncate font-medium text-fg hover:text-brand hover:underline">
                              {name}
                            </Link>
                            <p className="text-[10.5px] text-fg-subtle">
                              {product.sku ?? "No SKU"} · {product.variantCount ?? 1} variant
                              {(product.variantCount ?? 1) === 1 ? "" : "s"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <ProductStatusBadge status={product.status} />
                        {product.featured && (
                          <p className="mt-1">
                            <Badge tone="gold">Featured</Badge>
                          </p>
                        )}
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium tabular-nums ${
                            product.stock <= 5 ? "text-danger" : product.stock <= 15 ? "text-gold-strong" : "text-fg"
                          }`}
                        >
                          {product.stock} in stock
                        </span>
                        {product.trackInventory ? null : (
                          <p className="text-[10px] text-fg-subtle">Not tracked</p>
                        )}
                      </td>
                      <td className="text-fg-muted">
                        {product.categoryName ? (product.categoryName as { en?: string }).en : "—"}
                      </td>
                      <td className="text-fg-muted">{product.productType ?? "—"}</td>
                      <td className="text-fg-muted">{product.vendor}</td>
                      <td className="text-end whitespace-nowrap tabular-nums">
                        <span className="font-semibold">{formatPrice(product.price)}</span>
                        {product.compareAtPrice && (
                          <p className="text-[10px] text-fg-subtle line-through">{formatPrice(product.compareAtPrice)}</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-fg-muted">{formatDate(product.updatedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/products"
          params={{
            tab: tab === "all" ? undefined : tab,
            q: params.q,
            category: categoryFilter === "all" ? undefined : categoryFilter,
            sort: sort === "title" ? undefined : sort,
          }}
          page={currentPage}
          totalPages={totalPages}
        />
      </Card>
    </div>
  );
}

export default function AdminProductsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
