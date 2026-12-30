"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  admins,
  customerEvents,
  customers,
  discounts,
  fulfillmentStatuses,
  orderEvents,
  orders,
  paymentStatuses,
  productVariants,
  products,
  storeSettings,
  visitors,
  type Localized,
} from "@/lib/db/schema";
import {
  createSession,
  destroySession,
  getSession,
  hashPassword,
  verifyPassword,
} from "@/lib/admin/auth";
import { isSlug } from "@/lib/utils";

/** Every admin action re-checks auth — server actions are directly POSTable. */
async function requireAdmin() {
  const admin = await getSession();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}

function text(formData: FormData, key: string, max = 10_000): string {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function optionalText(formData: FormData, key: string, max = 10_000): string | null {
  const value = text(formData, key, max);
  return value === "" ? null : value;
}

function numberValue(formData: FormData, key: string): number {
  return Number(formData.get(key) ?? 0);
}

function optionalNumber(formData: FormData, key: string): number | null {
  const raw = text(formData, key);
  if (raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function bool(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function parseTags(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 20);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function revalidateStorefront(slug?: string) {
  revalidatePath("/en/shop");
  revalidatePath("/ur/shop");
  // Product listings/slug caches (getProduct/getProductSlugs) are tagged
  // "products" — invalidate them so a new product is immediately viewable.
  revalidateTag("products", "minutes");
  if (slug) {
    revalidatePath(`/en/shop/${slug}`);
    revalidatePath(`/ur/shop/${slug}`);
  }
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export async function loginAction(
  _prev: { error: string } | null,
  formData: FormData
): Promise<{ error: string } | null> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };

  const admin = await createSession(email, password);
  if (!admin) return { error: "Invalid email or password." };

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

async function logOrderEvent(
  orderId: number,
  type: string,
  message: string,
  actor = "admin",
  metadata?: Record<string, unknown>
) {
  await db.insert(orderEvents).values({
    orderId,
    type,
    message,
    actor,
    metadata: metadata ?? null,
  });
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const code = String(formData.get("code") ?? "");
  const status = String(formData.get("status")) as (typeof ORDER_STATUSES)[number];
  if (!id || !ORDER_STATUSES.includes(status)) {
    throw new Error("Invalid input");
  }

  const now = new Date();
  const patch: Partial<typeof orders.$inferInsert> = { status, updatedAt: now };
  if (status === "delivered") {
    patch.paymentStatus = "paid";
    patch.paidAt = now;
    patch.fulfillmentStatus = "fulfilled";
    patch.fulfilledAt = now;
  } else if (status === "shipped" || status === "packed") {
    patch.fulfillmentStatus = status === "shipped" ? "fulfilled" : "partial";
    if (status === "shipped") patch.fulfilledAt = now;
  } else if (status === "cancelled") {
    patch.cancelledAt = now;
    patch.fulfillmentStatus = "restocked";
  } else if (status === "pending") {
    patch.cancelledAt = null;
  }

  await db.update(orders).set(patch).where(eq(orders.id, id));
  await logOrderEvent(id, "status", `Status changed to ${status}`, "admin", { status });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${code}`);
}

export async function updatePaymentStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const code = String(formData.get("code") ?? "");
  const status = String(formData.get("paymentStatus")) as (typeof paymentStatuses)[number];
  if (!id || !paymentStatuses.includes(status)) throw new Error("Invalid input");

  await db
    .update(orders)
    .set({
      paymentStatus: status,
      paidAt: status === "paid" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id));
  await logOrderEvent(id, "payment", `Payment marked as ${status.replaceAll("_", " ")}`, "admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${code}`);
}

export async function updateFulfillmentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const code = String(formData.get("code") ?? "");
  const status = String(formData.get("fulfillmentStatus")) as (typeof fulfillmentStatuses)[number];
  if (!id || !fulfillmentStatuses.includes(status)) throw new Error("Invalid input");
  const trackingNumber = optionalText(formData, "trackingNumber", 100);
  const trackingUrl = optionalText(formData, "trackingUrl", 500);

  await db
    .update(orders)
    .set({
      fulfillmentStatus: status,
      fulfilledAt: status === "fulfilled" ? new Date() : null,
      trackingNumber,
      trackingUrl,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id));
  await logOrderEvent(
    id,
    "fulfillment",
    status === "fulfilled" ? "Order fulfilled and tracking added" : `Fulfillment set to ${status}`,
    "admin",
    { trackingNumber }
  );
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${code}`);
}

export async function archiveOrderAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const code = String(formData.get("code") ?? "");
  if (!id) throw new Error("Invalid input");
  await db.update(orders).set({ archived: true, updatedAt: new Date() }).where(eq(orders.id, id));
  await logOrderEvent(id, "archived", "Order archived", "admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${code}`);
}

export async function addOrderNoteAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = Number(formData.get("id"));
  const code = String(formData.get("code") ?? "");
  const note = text(formData, "note", 1000);
  if (!id || !note) throw new Error("Note is required");
  await logOrderEvent(id, "note", note, admin.name);
  revalidatePath(`/admin/orders/${code}`);
}

export async function bulkOrderAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const ids = formData
    .getAll("ids")
    .map((value) => Number(value))
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 100);
  const action = text(formData, "action");
  if (ids.length === 0 || !["paid", "fulfill", "archive", "unarchive"].includes(action)) {
    throw new Error("Select orders and an action");
  }

  const now = new Date();
  if (action === "paid") {
    await db.update(orders).set({ paymentStatus: "paid", paidAt: now, updatedAt: now }).where(inArray(orders.id, ids));
  } else if (action === "fulfill") {
    await db
      .update(orders)
      .set({ fulfillmentStatus: "fulfilled", fulfilledAt: now, updatedAt: now })
      .where(inArray(orders.id, ids));
  } else {
    await db.update(orders).set({ archived: action === "archive", updatedAt: now }).where(inArray(orders.id, ids));
  }

  revalidatePath("/admin/orders");
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

export async function updateStockAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | null> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  const stock = Number(formData.get("stock"));
  if (!slug || !Number.isInteger(stock) || stock < 0 || stock > 100_000) {
    return { error: "Stock must be a whole number between 0 and 100,000." };
  }
  await db.update(products).set({ stock, updatedAt: new Date() }).where(eq(products.slug, slug));
  await db
    .update(productVariants)
    .set({ stock })
    .where(sql`${productVariants.productId} = (SELECT id FROM products WHERE slug = ${slug}) AND ${productVariants.key} = '250g'`);
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${slug}`);
  revalidateStorefront(slug);
  return { ok: true };
}

type VariantInput = {
  key: string;
  labelEn: string;
  labelUr?: string;
  price: number | null;
  stock: number;
  sku?: string;
};

function parseVariants(raw: string): VariantInput[] {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const variants: VariantInput[] = [];
    for (const item of parsed.slice(0, 40)) {
      if (typeof item !== "object" || item === null) continue;
      const row = item as Record<string, unknown>;
      const key = String(row.key ?? "").trim().slice(0, 40);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      variants.push({
        key,
        labelEn: String(row.labelEn ?? key).trim().slice(0, 120) || key,
        labelUr: String(row.labelUr ?? "").trim().slice(0, 120) || undefined,
        price:
          row.price === null || row.price === "" || row.price === undefined
            ? null
            : Math.max(0, Math.round(Number(row.price))),
        stock: Math.max(0, Math.round(Number(row.stock ?? 0))),
        sku: String(row.sku ?? "").trim().slice(0, 80) || undefined,
      });
    }
    return variants;
  } catch {
    return [];
  }
}

async function uniqueSlug(base: string, ignoreId?: number): Promise<string> {
  const clean = slugify(base) || `product-${Date.now()}`;
  let candidate = clean;
  for (let i = 2; i < 100; i++) {
    const [existing] = await db
      .select({ id: products.id, slug: products.slug })
      .from(products)
      .where(eq(products.slug, candidate))
      .limit(1);
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${clean}-${i}`;
  }
  return `${clean}-${Date.now()}`;
}

export async function saveProductAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | null> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = text(formData, "title", 140);
  const titleUr = text(formData, "titleUr", 140);
  const tagline = text(formData, "tagline", 240);
  const taglineUr = text(formData, "taglineUr", 240);
  const description = text(formData, "description", 5000);
  const descriptionUr = text(formData, "descriptionUr", 5000);
  const slugInput = text(formData, "slug", 80);
  const price = numberValue(formData, "price");
  const compareAtPrice = optionalNumber(formData, "compareAtPrice");
  const costPerItem = optionalNumber(formData, "costPerItem");
  const stock = numberValue(formData, "stock");
  const weightGrams = optionalNumber(formData, "weightGrams") ?? 250;
  const status = text(formData, "status") as "draft" | "active" | "archived";
  const categoryId = optionalNumber(formData, "categoryId");
  const vendor = text(formData, "vendor", 100) || "IRZA";
  const productType = optionalText(formData, "productType", 100);
  const tags = parseTags(text(formData, "tags", 500));
  const sku = optionalText(formData, "sku", 80);
  const barcode = optionalText(formData, "barcode", 80);
  const seoTitle = optionalText(formData, "seoTitle", 160);
  const seoDescription = optionalText(formData, "seoDescription", 320);
  const images = text(formData, "images", 3000)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);
  const featured = bool(formData, "featured");
  const bestseller = bool(formData, "bestseller");
  const trackInventory = bool(formData, "trackInventory");
  const continueSelling = bool(formData, "continueSelling");
  const variants = parseVariants(text(formData, "variants", 20_000));

  if (title.length < 2) return { error: "Product title is required." };
  if (!Number.isInteger(price) || price <= 0) return { error: "Price must be a positive whole number (PKR)." };
  if (compareAtPrice !== null && (!Number.isInteger(compareAtPrice) || compareAtPrice <= price)) {
    return { error: "Compare-at price must be greater than the price." };
  }
  if (costPerItem !== null && (!Number.isInteger(costPerItem) || costPerItem < 0)) {
    return { error: "Cost per item must be a positive whole number." };
  }
  if (!Number.isInteger(stock) || stock < 0) return { error: "Stock must be a whole number ≥ 0." };
  if (!["draft", "active", "archived"].includes(status)) return { error: "Invalid status." };
  if (slugInput && !isSlug(slugInput)) return { error: "Handle can only contain lowercase letters, numbers and hyphens." };

  const existing = id
    ? (await db.select().from(products).where(eq(products.id, id)).limit(1))[0]
    : undefined;
  if (id && !existing) return { error: "Product not found." };

  const slug = await uniqueSlug(slugInput || title, id || undefined);
  const name: Localized = { en: title, ur: titleUr || existing?.name.ur };
  const taglineLocalized: Localized | null =
    tagline || taglineUr || existing?.tagline
      ? { en: tagline || existing?.tagline?.en || "", ur: taglineUr || existing?.tagline?.ur }
      : null;
  const descriptionLocalized: Localized | null =
    description || descriptionUr || existing?.description
      ? {
          en: description || existing?.description?.en || "",
          ur: descriptionUr || existing?.description?.ur,
        }
      : null;

  const values = {
    slug,
    name,
    tagline: taglineLocalized,
    description: descriptionLocalized,
    price,
    compareAtPrice,
    costPerItem,
    stock,
    status,
    categoryId,
    vendor,
    productType,
    tags,
    sku,
    barcode,
    weightGrams,
    trackInventory,
    continueSelling,
    seoTitle,
    seoDescription,
    images,
    featured,
    bestseller,
    publishedAt: status === "active" ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt ?? null,
    updatedAt: new Date(),
  };

  let productId = id;
  if (existing) {
    await db.update(products).set(values).where(eq(products.id, existing.id));
    productId = existing.id;
  } else {
    const [created] = await db
      .insert(products)
      .values({ ...values, highlights: [] })
      .returning({ id: products.id });
    productId = created.id;
  }

  // Replace variants with the submitted set (order lines already carry snapshots).
  const finalVariants =
    variants.length > 0
      ? variants
      : [
          {
            key: "250g",
            labelEn: "250g pouch",
            labelUr: "250 گرام کا پیکٹ",
            price: null,
            stock,
          },
        ];
  await db.delete(productVariants).where(eq(productVariants.productId, productId));
  await db.insert(productVariants).values(
    finalVariants.map((variant, index) => ({
      productId,
      key: variant.key,
      label: { en: variant.labelEn, ur: variant.labelUr },
      price: variant.price,
      stock: variant.stock,
      sku: variant.sku ?? (sku ? `${sku}-${variant.key.toUpperCase()}` : null),
      sortOrder: index,
    }))
  );

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${slug}`);
  revalidateStorefront(slug);

  if (!existing) redirect(`/admin/products/${slug}?created=1`);
  return { ok: true };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) throw new Error("Invalid product");
  const [row] = await db.select({ slug: products.slug }).from(products).where(eq(products.id, id)).limit(1);
  await db.delete(products).where(eq(products.id, id));
  revalidatePath("/admin/products");
  if (row) revalidateStorefront(row.slug);
  redirect("/admin/products");
}

export async function duplicateProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) throw new Error("Invalid product");
  const [source] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!source) throw new Error("Product not found");
  const variants = await db.select().from(productVariants).where(eq(productVariants.productId, id));
  const slug = await uniqueSlug(`${source.slug}-copy`);
  const [created] = await db
    .insert(products)
    .values({
      slug,
      name: { ...source.name, en: `${source.name.en} (copy)` },
      tagline: source.tagline,
      description: source.description,
      highlights: source.highlights ?? [],
      categoryId: source.categoryId,
      price: source.price,
      compareAtPrice: source.compareAtPrice,
      images: source.images,
      variantImages: source.variantImages,
      featured: false,
      bestseller: false,
      status: "draft",
      stock: source.stock,
      origin: source.origin,
      netWeight: source.netWeight,
      vendor: source.vendor,
      productType: source.productType,
      tags: source.tags,
      sku: source.sku ? `${source.sku}-COPY` : null,
      barcode: null,
      costPerItem: source.costPerItem,
      weightGrams: source.weightGrams,
      trackInventory: source.trackInventory,
      continueSelling: source.continueSelling,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      publishedAt: null,
    })
    .returning({ id: products.id });
  if (variants.length > 0) {
    await db.insert(productVariants).values(
      variants.map((v) => ({
        productId: created.id,
        key: v.key,
        label: v.label,
        price: v.price,
        stock: v.stock,
        sku: v.sku ? `${v.sku}-COPY` : null,
        sortOrder: v.sortOrder,
      }))
    );
  }
  revalidatePath("/admin/products");
  redirect(`/admin/products/${slug}`);
}

export async function bulkProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const ids = formData
    .getAll("ids")
    .map((value) => Number(value))
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 100);
  const action = text(formData, "action");
  if (ids.length === 0 || !["active", "draft", "archived", "delete"].includes(action)) {
    throw new Error("Select products and an action");
  }

  if (action === "delete") {
    await db.delete(products).where(inArray(products.id, ids));
  } else {
    await db
      .update(products)
      .set({ status: action as "active" | "draft" | "archived", updatedAt: new Date() })
      .where(inArray(products.id, ids));
  }
  revalidatePath("/admin/products");
  revalidateStorefront();
}

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

export async function updateCustomerAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const name = text(formData, "name", 120);
  const email = optionalText(formData, "email", 160);
  const phone = text(formData, "phone", 30);
  if (!id || name.length < 2 || !phone) throw new Error("Invalid customer");

  await db
    .update(customers)
    .set({
      name,
      email,
      phone,
      address: optionalText(formData, "address", 300),
      city: optionalText(formData, "city", 80),
      province: optionalText(formData, "province", 80),
      postalCode: optionalText(formData, "postalCode", 12),
      tags: parseTags(text(formData, "tags", 500)),
      notes: optionalText(formData, "notes", 3000),
      marketingOptIn: bool(formData, "marketingOptIn"),
      updatedAt: new Date(),
    })
    .where(eq(customers.id, id));
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${id}`);
}

export async function addCustomerNoteAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = Number(formData.get("id"));
  const note = text(formData, "note", 1000);
  if (!id || !note) throw new Error("Note is required");
  await db.insert(customerEvents).values({
    customerId: id,
    type: "note",
    label: note,
    metadata: { author: admin.name },
  });
  revalidatePath(`/admin/customers/${id}`);
}

/* ------------------------------------------------------------------ */
/* Discounts                                                           */
/* ------------------------------------------------------------------ */

export async function saveDiscountAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | null> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const code = text(formData, "code", 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const type = text(formData, "type") as "percentage" | "fixed" | "free_shipping";
  const value = numberValue(formData, "value");
  const minSubtotal = numberValue(formData, "minSubtotal");
  const usageLimit = optionalNumber(formData, "usageLimit");
  const status = text(formData, "status") as "active" | "scheduled" | "expired" | "draft";
  const description = optionalText(formData, "description", 300);
  const startsRaw = text(formData, "startsAt");
  const endsRaw = text(formData, "endsAt");

  if (code.length < 3) return { error: "Code must be at least 3 characters." };
  if (!["percentage", "fixed", "free_shipping"].includes(type)) return { error: "Invalid discount type." };
  if (!["active", "scheduled", "expired", "draft"].includes(status)) return { error: "Invalid status." };
  if (type === "percentage" && (value <= 0 || value > 100)) return { error: "Percentage must be between 1 and 100." };
  if (type === "fixed" && value <= 0) return { error: "Fixed discount must be greater than zero." };
  if (minSubtotal < 0 || !Number.isInteger(minSubtotal)) return { error: "Minimum order must be 0 or more." };
  if (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit <= 0)) {
    return { error: "Usage limit must be a positive whole number." };
  }
  const startsAt = startsRaw ? new Date(startsRaw) : null;
  const endsAt = endsRaw ? new Date(endsRaw) : null;
  if (startsAt && Number.isNaN(startsAt.getTime())) return { error: "Invalid start date." };
  if (endsAt && Number.isNaN(endsAt.getTime())) return { error: "Invalid end date." };
  if (startsAt && endsAt && endsAt <= startsAt) return { error: "End date must be after the start date." };

  const values = {
    code,
    description,
    type,
    value: type === "free_shipping" ? 0 : value,
    minSubtotal,
    usageLimit,
    status,
    startsAt,
    endsAt,
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(discounts).set(values).where(eq(discounts.id, id));
  } else {
    const [existing] = await db.select({ id: discounts.id }).from(discounts).where(eq(discounts.code, code)).limit(1);
    if (existing) return { error: "A discount with this code already exists." };
    await db.insert(discounts).values(values);
  }
  revalidatePath("/admin/discounts");
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleDiscountAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) throw new Error("Invalid discount");
  const [row] = await db.select({ status: discounts.status }).from(discounts).where(eq(discounts.id, id)).limit(1);
  if (!row) return;
  await db
    .update(discounts)
    .set({ status: row.status === "active" ? "expired" : "active", updatedAt: new Date() })
    .where(eq(discounts.id, id));
  revalidatePath("/admin/discounts");
}

export async function deleteDiscountAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) throw new Error("Invalid discount");
  await db.delete(discounts).where(eq(discounts.id, id));
  revalidatePath("/admin/discounts");
}

/* ------------------------------------------------------------------ */
/* Visitors                                                            */
/* ------------------------------------------------------------------ */

export async function updateVisitorAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) throw new Error("Invalid visitor");
  const email = optionalText(formData, "email", 180);
  const name = optionalText(formData, "name", 120);
  const consent = bool(formData, "consent");
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Invalid email");
  await db
    .update(visitors)
    .set({ email, name, consent, emailSource: email ? "manual" : null })
    .where(eq(visitors.id, id));
  revalidatePath("/admin/visitors");
  revalidatePath(`/admin/visitors/${id}`);
}

export async function deleteVisitorAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) throw new Error("Invalid visitor");
  await db.delete(visitors).where(eq(visitors.id, id));
  revalidatePath("/admin/visitors");
}

/* ------------------------------------------------------------------ */
/* Settings + team                                                     */
/* ------------------------------------------------------------------ */

export async function saveSettingsAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | null> {
  await requireAdmin();
  const storeName = text(formData, "storeName", 120);
  const email = text(formData, "email", 160);
  const phone = text(formData, "phone", 40);
  const whatsapp = text(formData, "whatsapp", 40);
  const shippingFee = numberValue(formData, "shippingFee");
  const freeShippingThreshold = numberValue(formData, "freeShippingThreshold");
  if (!storeName || !email.includes("@")) return { error: "Store name and a valid email are required." };
  if (!Number.isInteger(shippingFee) || shippingFee < 0) return { error: "Delivery fee must be 0 or more." };
  if (!Number.isInteger(freeShippingThreshold) || freeShippingThreshold < 0) {
    return { error: "Free delivery threshold must be 0 or more." };
  }

  const values = {
    storeName,
    email,
    phone,
    whatsapp,
    address: text(formData, "address", 300),
    city: text(formData, "city", 80),
    province: text(formData, "province", 80),
    currency: text(formData, "currency", 8) || "PKR",
    shippingFee,
    freeShippingThreshold,
    codEnabled: bool(formData, "codEnabled"),
    announcement: optionalText(formData, "announcement", 300),
    updatedAt: new Date(),
  };

  await db
    .insert(storeSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: storeSettings.id, set: values });
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  revalidateStorefront();
  return { ok: true };
}

export async function changePasswordAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | null> {
  const admin = await requireAdmin();
  const current = text(formData, "currentPassword", 200);
  const next = text(formData, "newPassword", 200);
  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  const [row] = await db.select().from(admins).where(eq(admins.id, admin.id)).limit(1);
  if (!row || !verifyPassword(current, row.passwordHash)) {
    return { error: "Current password is incorrect." };
  }
  await db
    .update(admins)
    .set({ passwordHash: hashPassword(next), updatedAt: new Date() })
    .where(eq(admins.id, admin.id));
  return { ok: true };
}

export async function addStaffAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | null> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") return { error: "Only the store owner can invite staff." };
  const name = text(formData, "name", 100);
  const email = text(formData, "email", 160).toLowerCase();
  const password = text(formData, "password", 200);
  const role = text(formData, "role") as "owner" | "staff";
  if (!name || !email.includes("@")) return { error: "Name and a valid email are required." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (!["owner", "staff"].includes(role)) return { error: "Invalid role." };
  const [existing] = await db.select({ id: admins.id }).from(admins).where(eq(admins.email, email)).limit(1);
  if (existing) return { error: "An account with this email already exists." };
  await db.insert(admins).values({ name, email, passwordHash: hashPassword(password), role });
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function removeStaffAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") throw new Error("Only the owner can remove staff");
  const id = Number(formData.get("id"));
  if (!id || id === admin.id) throw new Error("You cannot remove your own account");
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(admins);
  if (Number(n) <= 1) throw new Error("At least one admin is required");
  await db.delete(admins).where(eq(admins.id, id));
  revalidatePath("/admin/settings");
}
