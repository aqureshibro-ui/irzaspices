import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { asc, desc, like, or } from "drizzle-orm";
import { Package, Search, ShoppingBag, Users } from "lucide-react";
import { db } from "@/lib/db";
import { customers, orders, products } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";
import {
  Avatar,
  Card,
  CardHeader,
  CustomerSegmentBadge,
  EmptyState,
  OrderStatusBadge,
  PageHeader,
  PaymentBadge,
  ProductStatusBadge,
  formatDate,
} from "../admin-ui";

export const metadata: Metadata = { title: "Search" };

type SearchParams = { q?: string; type?: string };
type ResultType = "all" | "orders" | "products" | "customers";

function SearchSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-10 w-56 rounded-lg bg-surface-2" />
      <div className="mt-6 h-14 rounded-xl bg-surface-2" />
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-80 rounded-xl bg-surface-2" />)}
      </div>
    </div>
  );
}

async function SearchContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const type = (["all", "orders", "products", "customers"].includes(params.type ?? "")
    ? params.type
    : "all") as ResultType;
  const term = `%${query.replaceAll("%", "").replaceAll("_", "")}%`;
  const hasQuery = query.length > 0;

  const [productRows, orderRows, customerRows] = await Promise.all([
    hasQuery && (type === "all" || type === "products")
      ? db
          .select()
          .from(products)
          .where(or(like(products.name, term), like(products.slug, term), like(products.sku, term), like(products.vendor, term)))
          .orderBy(asc(products.name))
          .limit(12)
      : Promise.resolve([]),
    hasQuery && (type === "all" || type === "orders")
      ? db
          .select()
          .from(orders)
          .where(or(like(orders.code, term), like(orders.customerName, term), like(orders.phone, term), like(orders.email, term)))
          .orderBy(desc(orders.createdAt))
          .limit(12)
      : Promise.resolve([]),
    hasQuery && (type === "all" || type === "customers")
      ? db
          .select()
          .from(customers)
          .where(or(like(customers.name, term), like(customers.phone, term), like(customers.email, term), like(customers.city, term)))
          .orderBy(desc(customers.totalSpent))
          .limit(12)
      : Promise.resolve([]),
  ]);

  const resultCount = productRows.length + orderRows.length + customerRows.length;
  const tabs: Array<{ key: ResultType; label: string }> = [
    { key: "all", label: "Everything" },
    { key: "orders", label: "Orders" },
    { key: "products", label: "Products" },
    { key: "customers", label: "Customers" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Global search"
        title="Search"
        description="Find an order, product or customer by code, name, phone, email, SKU or city."
      />

      <Card className="mt-6">
        <form action="/admin/search" method="GET" className="flex flex-col gap-3 sm:flex-row">
          <div className="admin-search flex-1">
            <Search className="h-4 w-4 shrink-0" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              autoFocus
              placeholder="Try IRZA-3001, black pepper, 0321… or Lahore"
              aria-label="Search admin"
              className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle"
            />
          </div>
          <button type="submit" className="admin-btn admin-btn-primary">Search</button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-1">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/search?${new URLSearchParams({ q: query, ...(tab.key === "all" ? {} : { type: tab.key }) }).toString()}`}
              className={`admin-tab ${type === tab.key ? "admin-tab-active" : ""}`}
            >
              {tab.label}
            </Link>
          ))}
          {hasQuery && <span className="ms-auto text-[11px] text-fg-subtle">{resultCount} results for “{query}”</span>}
        </div>
      </Card>

      {!hasQuery ? (
        <Card className="mt-5">
          <EmptyState
            title="Search across the whole store"
            description="Every result links straight to the record. Try an order code, customer phone number, product name or SKU."
            icon={<Search className="h-5 w-5" />}
          />
          <div className="mx-auto grid max-w-2xl gap-3 pb-6 sm:grid-cols-3">
            {[
              { href: "/admin/orders", label: "Browse orders", icon: ShoppingBag, detail: "Payment & fulfillment" },
              { href: "/admin/products", label: "Browse products", icon: Package, detail: "Inventory & pricing" },
              { href: "/admin/customers", label: "Browse customers", icon: Users, detail: "Segments & behavior" },
            ].map((shortcut) => (
              <Link key={shortcut.href} href={shortcut.href} className="admin-card p-4 transition-colors hover:border-brand/40">
                <shortcut.icon className="h-4 w-4 text-brand" />
                <p className="mt-2 text-[12.5px] font-semibold text-fg">{shortcut.label}</p>
                <p className="text-[10.5px] text-fg-subtle">{shortcut.detail}</p>
              </Link>
            ))}
          </div>
        </Card>
      ) : resultCount === 0 ? (
        <Card className="mt-5">
          <EmptyState
            title={`No matches for “${query}”`}
            description="Check the spelling or try a shorter term. You can also search by phone digits without spaces."
            icon={<Search className="h-5 w-5" />}
          />
        </Card>
      ) : (
        <div className="mt-5 grid gap-5 xl:grid-cols-3">
          {(type === "all" || type === "orders") && (
            <Card padded={false}>
              <CardHeader title="Orders" description={`${orderRows.length} matches`} action={<ShoppingBag className="h-4 w-4 text-gold" />} />
              {orderRows.length === 0 ? (
                <EmptyState title="No order matches" icon={<ShoppingBag className="h-5 w-5" />} />
              ) : (
                <ul className="divide-y divide-border">
                  {orderRows.map((order) => (
                    <li key={order.id}>
                      <Link href={`/admin/orders/${order.code}`} className="block px-5 py-3.5 transition-colors hover:bg-surface-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="admin-code">{order.code}</span>
                          <span className="text-[11.5px] font-semibold tabular-nums">{formatPrice(order.total)}</span>
                        </div>
                        <p className="mt-1 truncate text-[12px] text-fg-muted">{order.customerName} · {order.city}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <OrderStatusBadge status={order.status} />
                          <PaymentBadge status={order.paymentStatus} />
                          <span className="text-[10px] text-fg-subtle">{formatDate(order.createdAt)}</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {(type === "all" || type === "products") && (
            <Card padded={false}>
              <CardHeader title="Products" description={`${productRows.length} matches`} action={<Package className="h-4 w-4 text-brand" />} />
              {productRows.length === 0 ? (
                <EmptyState title="No product matches" icon={<Package className="h-5 w-5" />} />
              ) : (
                <ul className="divide-y divide-border">
                  {productRows.map((product) => (
                    <li key={product.id}>
                      <Link href={`/admin/products/${product.slug}`} className="flex gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2">
                        <span className="admin-thumb h-12 w-12 shrink-0">
                          {product.images[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.images[0]} alt="" className="h-full w-full object-contain p-1" />
                          ) : (
                            <Package className="m-auto h-4 w-4 text-fg-subtle" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12.5px] font-semibold text-fg">{product.name.en}</span>
                            <span className="shrink-0 text-[11.5px] font-semibold tabular-nums">{formatPrice(product.price)}</span>
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-fg-subtle">{product.sku ?? product.slug}</span>
                          <span className="mt-1.5 flex items-center gap-1.5">
                            <ProductStatusBadge status={product.status} />
                            <span className="text-[10px] text-fg-subtle">{product.stock} in stock</span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {(type === "all" || type === "customers") && (
            <Card padded={false}>
              <CardHeader title="Customers" description={`${customerRows.length} matches`} action={<Users className="h-4 w-4 text-fg-muted" />} />
              {customerRows.length === 0 ? (
                <EmptyState title="No customer matches" icon={<Users className="h-5 w-5" />} />
              ) : (
                <ul className="divide-y divide-border">
                  {customerRows.map((customer) => (
                    <li key={customer.id}>
                      <Link href={`/admin/customers/${customer.id}`} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2">
                        <Avatar name={customer.name} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12.5px] font-semibold text-fg">{customer.name}</span>
                            <span className="shrink-0 text-[11px] font-semibold tabular-nums">{formatPrice(customer.totalSpent)}</span>
                          </span>
                          <span className="mt-0.5 block truncate text-[10.5px] text-fg-subtle">{customer.phone} · {customer.city ?? "—"}</span>
                          <span className="mt-1.5 flex items-center gap-1.5">
                            <CustomerSegmentBadge ordersCount={customer.ordersCount} totalSpent={customer.totalSpent} lastOrderAt={customer.lastOrderAt} />
                            <span className="text-[10px] text-fg-subtle">{customer.ordersCount} orders</span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
