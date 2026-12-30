"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus, Save, Trash2 } from "lucide-react";
import { saveProductAction } from "../../actions";
import { Card, CardHeader } from "../admin-ui";
import { MediaManager } from "./media-manager";

export type EditorVariant = {
  key: string;
  labelEn: string;
  labelUr: string;
  price: number | null;
  stock: number;
  sku: string;
};

export type EditorProduct = {
  id: number;
  title: string;
  titleUr: string;
  tagline: string;
  taglineUr: string;
  description: string;
  descriptionUr: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  costPerItem: number | null;
  stock: number;
  sku: string;
  barcode: string;
  status: "draft" | "active" | "archived";
  categoryId: number | null;
  vendor: string;
  productType: string;
  tags: string[];
  images: string[];
  featured: boolean;
  bestseller: boolean;
  trackInventory: boolean;
  continueSelling: boolean;
  weightGrams: number;
  seoTitle: string;
  seoDescription: string;
  variants: EditorVariant[];
};

const input = "admin-input";
const label = "admin-label";

export function ProductEditor({
  product,
  categories,
}: {
  product: EditorProduct | null;
  categories: Array<{ id: number; name: string }>;
}) {
  const [state, action, pending] = useActionState(saveProductAction, null);
  const [price, setPrice] = useState(product?.price ?? 0);
  const [cost, setCost] = useState(product?.costPerItem ?? 0);
  const [variants, setVariants] = useState<EditorVariant[]>(
    product?.variants.length
      ? product.variants
      : [{ key: "250g", labelEn: "250g pouch", labelUr: "250 گرام کا پیکٹ", price: null, stock: 0, sku: "" }]
  );

  const margin = price > 0 && cost > 0 ? ((price - cost) / price) * 100 : null;
  const profit = price > 0 && cost > 0 ? price - cost : null;

  function updateVariant(index: number, patch: Partial<EditorVariant>) {
    setVariants((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <form action={action} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,1fr)]">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />

      <div className="space-y-5">
        {state?.error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-sm font-medium text-brand">
            Saved. Storefront pages have been revalidated.
          </p>
        )}

        <Card>
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className={label}>
                Title <span className="text-danger">*</span>
              </label>
              <input
                id="title"
                name="title"
                required
                maxLength={140}
                defaultValue={product?.title ?? ""}
                placeholder="e.g. Black Pepper"
                className={`${input} text-base font-medium`}
              />
            </div>
            <div>
              <label htmlFor="titleUr" className={label}>
                Urdu title <span className="font-normal normal-case tracking-normal text-fg-subtle">(optional)</span>
              </label>
              <input
                id="titleUr"
                name="titleUr"
                dir="rtl"
                defaultValue={product?.titleUr ?? ""}
                placeholder="کالی مرچ"
                className={input}
              />
            </div>
            <div>
              <label htmlFor="tagline" className={label}>
                Tagline
              </label>
              <input
                id="tagline"
                name="tagline"
                maxLength={240}
                defaultValue={product?.tagline ?? ""}
                placeholder="Bold, sharp, and warming"
                className={input}
              />
            </div>
            <div>
              <label htmlFor="taglineUr" className={label}>
                Urdu tagline
              </label>
              <input
                id="taglineUr"
                name="taglineUr"
                dir="rtl"
                defaultValue={product?.taglineUr ?? ""}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="description" className={label}>
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={7}
                defaultValue={product?.description ?? ""}
                placeholder="Tell the story: origin, harvest, aroma, how to use it…"
                className={`${input} min-h-36 py-2.5 leading-relaxed`}
              />
            </div>
            <div>
              <label htmlFor="descriptionUr" className={label}>
                Urdu description
              </label>
              <textarea
                id="descriptionUr"
                name="descriptionUr"
                rows={5}
                dir="rtl"
                defaultValue={product?.descriptionUr ?? ""}
                className={`${input} py-2.5 leading-loose`}
              />
            </div>
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Media" description="Drag & drop, browse your device, or paste an image URL. First image is the hero." />
          <div className="p-5">
            <MediaManager initialImages={product?.images ?? []} />
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Pricing" description="All amounts in PKR" />
          <div className="space-y-5 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="price" className={label}>
                  Price <span className="text-danger">*</span>
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min={1}
                  required
                  value={price || ""}
                  onChange={(event) => setPrice(Number(event.target.value))}
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="compareAtPrice" className={label}>
                  Compare-at price
                </label>
                <input
                  id="compareAtPrice"
                  name="compareAtPrice"
                  type="number"
                  min={0}
                  defaultValue={product?.compareAtPrice ?? ""}
                  placeholder="Was"
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="costPerItem" className={label}>
                  Cost per item
                </label>
                <input
                  id="costPerItem"
                  name="costPerItem"
                  type="number"
                  min={0}
                  value={cost || ""}
                  onChange={(event) => setCost(Number(event.target.value))}
                  placeholder="Your cost"
                  className={input}
                />
              </div>
            </div>
            <div className="grid gap-3 rounded-xl border border-border bg-surface-2/40 p-4 sm:grid-cols-3">
              <div>
                <p className="text-[9.5px] tracking-wide text-fg-subtle uppercase">Margin</p>
                <p className="mt-1 text-lg font-semibold text-fg tabular-nums">
                  {margin == null ? "—" : `${margin.toFixed(1)}%`}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] tracking-wide text-fg-subtle uppercase">Profit / unit</p>
                <p className="mt-1 text-lg font-semibold text-fg tabular-nums">
                  {profit == null ? "—" : `Rs. ${profit.toLocaleString("en-PK")}`}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] tracking-wide text-fg-subtle uppercase">Price incl. delivery</p>
                <p className="mt-1 text-lg font-semibold text-fg tabular-nums">
                  {price > 0 ? `Rs. ${price.toLocaleString("en-PK")}` : "—"}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Inventory" description="Stock is shared across the 250g default pack unless variants override it." />
          <div className="space-y-5 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="stock" className={label}>
                  Stock available
                </label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min={0}
                  defaultValue={product?.stock ?? 0}
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="sku" className={label}>
                  SKU
                </label>
                <input id="sku" name="sku" defaultValue={product?.sku ?? ""} placeholder="IRZA-BP-250" className={input} />
              </div>
              <div>
                <label htmlFor="barcode" className={label}>
                  Barcode
                </label>
                <input id="barcode" name="barcode" defaultValue={product?.barcode ?? ""} className={input} />
              </div>
            </div>
            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2.5 text-[12.5px] font-medium text-fg">
                <input type="checkbox" name="trackInventory" defaultChecked={product?.trackInventory ?? true} className="admin-checkbox" />
                Track quantity
              </label>
              <label className="flex items-center gap-2.5 text-[12.5px] font-medium text-fg">
                <input type="checkbox" name="continueSelling" defaultChecked={product?.continueSelling ?? false} className="admin-checkbox" />
                Continue selling when out of stock
              </label>
            </div>
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader
            title="Variants"
            description="Pack sizes or grinds. Leave the price blank to use the product price."
            action={
              <button
                type="button"
                onClick={() =>
                  setVariants((rows) => [
                    ...rows,
                    { key: "", labelEn: "", labelUr: "", price: null, stock: 0, sku: "" },
                  ])
                }
                className="admin-btn admin-btn-ghost admin-btn-sm"
              >
                <Plus className="h-3.5 w-3.5" /> Add variant
              </button>
            }
          />
          <div className="overflow-x-auto p-5">
            {variants.length === 0 ? (
              <p className="py-4 text-center text-xs text-fg-subtle">No variants yet. Add a pack size to start selling.</p>
            ) : (
              <table className="w-full min-w-[640px] text-[12px]">
                <thead>
                  <tr className="text-start text-[9.5px] tracking-wide text-fg-subtle uppercase">
                    <th className="pb-2 text-start font-medium">Key</th>
                    <th className="pb-2 text-start font-medium">Label (EN)</th>
                    <th className="pb-2 text-start font-medium">Label (UR)</th>
                    <th className="pb-2 text-start font-medium">Price</th>
                    <th className="pb-2 text-start font-medium">Stock</th>
                    <th className="pb-2 text-start font-medium">SKU</th>
                    <th className="pb-2" />
                  </tr>
                </thead>
                <tbody className="space-y-2">
                  {variants.map((variant, index) => (
                    <tr key={index}>
                      <td className="pe-2 pb-2">
                        <input
                          value={variant.key}
                          onChange={(event) => updateVariant(index, { key: event.target.value })}
                          placeholder="250g"
                          className={`${input} h-9`}
                          aria-label={`Variant ${index + 1} key`}
                        />
                      </td>
                      <td className="pe-2 pb-2">
                        <input
                          value={variant.labelEn}
                          onChange={(event) => updateVariant(index, { labelEn: event.target.value })}
                          placeholder="250g pouch"
                          className={`${input} h-9`}
                          aria-label={`Variant ${index + 1} English label`}
                        />
                      </td>
                      <td className="pe-2 pb-2">
                        <input
                          value={variant.labelUr}
                          onChange={(event) => updateVariant(index, { labelUr: event.target.value })}
                          dir="rtl"
                          className={`${input} h-9`}
                          aria-label={`Variant ${index + 1} Urdu label`}
                        />
                      </td>
                      <td className="pe-2 pb-2">
                        <input
                          type="number"
                          min={0}
                          value={variant.price ?? ""}
                          onChange={(event) =>
                            updateVariant(index, { price: event.target.value === "" ? null : Number(event.target.value) })
                          }
                          placeholder="Base"
                          className={`${input} h-9`}
                          aria-label={`Variant ${index + 1} price`}
                        />
                      </td>
                      <td className="pe-2 pb-2">
                        <input
                          type="number"
                          min={0}
                          value={variant.stock}
                          onChange={(event) => updateVariant(index, { stock: Number(event.target.value) })}
                          className={`${input} h-9`}
                          aria-label={`Variant ${index + 1} stock`}
                        />
                      </td>
                      <td className="pe-2 pb-2">
                        <input
                          value={variant.sku}
                          onChange={(event) => updateVariant(index, { sku: event.target.value })}
                          className={`${input} h-9`}
                          aria-label={`Variant ${index + 1} SKU`}
                        />
                      </td>
                      <td className="pb-2">
                        <button
                          type="button"
                          onClick={() => setVariants((rows) => rows.filter((_, i) => i !== index))}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-fg-subtle hover:border-danger/40 hover:text-danger"
                          aria-label={`Remove variant ${index + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Shipping" description="Used for delivery estimates and packing" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <label htmlFor="weightGrams" className={label}>
                Weight (grams)
              </label>
              <input
                id="weightGrams"
                name="weightGrams"
                type="number"
                min={0}
                defaultValue={product?.weightGrams ?? 250}
                className={input}
              />
            </div>
            <div>
              <label className="admin-label">Fulfillment</label>
              <p className="flex h-10 items-center rounded-lg border border-border bg-surface-2/50 px-3 text-[12px] text-fg-muted">
                Manual · Pakistan-wide COD
              </p>
            </div>
          </div>
        </Card>

        <details className="admin-card overflow-hidden">
          <summary className="cursor-pointer list-none px-5 py-4 text-[13px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
            Search engine listing
          </summary>
          <div className="space-y-4 border-t border-border p-5">
            <div>
              <label htmlFor="seoTitle" className={label}>
                SEO title
              </label>
              <input
                id="seoTitle"
                name="seoTitle"
                maxLength={160}
                defaultValue={product?.seoTitle ?? ""}
                placeholder="IRZA Black Pepper — whole, sun-dried"
                className={input}
              />
            </div>
            <div>
              <label htmlFor="seoDescription" className={label}>
                SEO description
              </label>
              <textarea
                id="seoDescription"
                name="seoDescription"
                rows={3}
                maxLength={320}
                defaultValue={product?.seoDescription ?? ""}
                className={`${input} py-2.5`}
              />
            </div>
          </div>
        </details>
      </div>

      <div className="space-y-5 xl:sticky xl:top-20">
        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Publishing" description="Control where this product is visible" />
          <div className="space-y-4 p-5">
            <div>
              <label htmlFor="status" className={label}>
                Status
              </label>
              <select id="status" name="status" defaultValue={product?.status ?? "draft"} className={input}>
                <option value="active">Active — visible in shop</option>
                <option value="draft">Draft — hidden</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label htmlFor="slug" className={label}>
                Handle
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-fg-subtle">/shop/</span>
                <input
                  id="slug"
                  name="slug"
                  defaultValue={product?.slug ?? ""}
                  placeholder="auto-from-title"
                  className={`${input} font-mono text-[11.5px]`}
                />
              </div>
            </div>
            <div className="space-y-2.5">
              <label className="flex items-center gap-2.5 text-[12.5px] font-medium text-fg">
                <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} className="admin-checkbox" />
                Featured on homepage
              </label>
              <label className="flex items-center gap-2.5 text-[12.5px] font-medium text-fg">
                <input type="checkbox" name="bestseller" defaultChecked={product?.bestseller ?? false} className="admin-checkbox" />
                Bestseller badge
              </label>
            </div>
            <button type="submit" disabled={pending} className="admin-btn admin-btn-primary w-full disabled:opacity-60">
              <Save className="h-4 w-4" /> {pending ? "Saving…" : product ? "Save changes" : "Create product"}
            </button>
            {product && product.status === "active" ? (
              <Link
                href={`/en/shop/${product.slug}`}
                target="_blank"
                rel="noreferrer"
                className="admin-btn admin-btn-ghost w-full"
              >
                Preview in shop <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : product ? (
              <p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-center text-[11.5px] leading-relaxed text-fg-subtle">
                This product is {product.status === "draft" ? "a draft" : "archived"}. Activate it to preview it in the shop.
              </p>
            ) : null}
          </div>
        </Card>

        <Card padded={false} className="overflow-hidden">
          <CardHeader title="Product organization" />
          <div className="space-y-4 p-5">
            <div>
              <label htmlFor="categoryId" className={label}>
                Category
              </label>
              <select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""} className={input}>
                <option value="">No category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="productType" className={label}>
                Product type
              </label>
              <input
                id="productType"
                name="productType"
                defaultValue={product?.productType ?? ""}
                placeholder="Whole spice"
                className={input}
              />
            </div>
            <div>
              <label htmlFor="vendor" className={label}>
                Vendor
              </label>
              <input id="vendor" name="vendor" defaultValue={product?.vendor ?? "IRZA"} className={input} />
            </div>
            <div>
              <label htmlFor="tags" className={label}>
                Tags
              </label>
              <input
                id="tags"
                name="tags"
                defaultValue={(product?.tags ?? []).join(", ")}
                placeholder="pepper, bestseller, everyday"
                className={input}
              />
              <p className="mt-1.5 text-[10px] text-fg-subtle">Comma separated.</p>
            </div>
          </div>
        </Card>

        {product && (
          <p className="px-1 text-[10.5px] leading-relaxed text-fg-subtle">
            Changes to title, price, stock and status revalidate both EN and UR storefronts.
          </p>
        )}
      </div>
    </form>
  );
}
