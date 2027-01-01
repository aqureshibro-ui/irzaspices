import { relations } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
};

/** PKR is stored as an integer number of rupees (no decimals in practice). */
const money = (name: string) => integer(name, { mode: "number" }).notNull();

/* ------------------------------------------------------------------ */
/* Catalog                                                             */
/* ------------------------------------------------------------------ */

export const categories = sqliteTable(
  "categories",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    /** JSON-encoded { en, ur } display names */
    name: text("name", { mode: "json" }).$type<Localized>().notNull(),
    description: text("description", { mode: "json" }).$type<Localized>(),
    coverImage: text("cover_image"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("categories_sort_idx").on(t.sortOrder)],
);

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    name: text("name", { mode: "json" }).$type<Localized>().notNull(),
    tagline: text("tagline", { mode: "json" }).$type<Localized>(),
    description: text("description", { mode: "json" }).$type<Localized>(),
    /** Bullet points of purity/usage claims, localized. */
    highlights: text("highlights", { mode: "json" }).$type<Localized[]>(),
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    /** Base price for the default variant, PKR. */
    price: money("price"),
    compareAtPrice: integer("compare_at_price", { mode: "number" }),
    /** Static image paths, first entry is the hero image. */
    images: text("images", { mode: "json" }).$type<string[]>().notNull().default([]),
    /** Extra images per variant key (e.g. "500g") for variant image switching. */
    variantImages: text("variant_images", { mode: "json" })
      .$type<Record<string, string[]>>()
      .default({}),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    bestseller: integer("bestseller", { mode: "boolean" }).notNull().default(false),
    status: text("status")
      .$type<"draft" | "active" | "archived">()
      .notNull()
      .default("draft"),
    stock: integer("stock", { mode: "number" }).notNull().default(0),
    origin: text("origin", { mode: "json" }).$type<Localized>(),
    netWeight: text("net_weight").notNull().default("250g"),
    /* Shopify-style merchandising fields */
    vendor: text("vendor").notNull().default("IRZA"),
    productType: text("product_type"),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    sku: text("sku"),
    barcode: text("barcode"),
    costPerItem: integer("cost_per_item", { mode: "number" }),
    weightGrams: integer("weight_grams", { mode: "number" }).notNull().default(250),
    trackInventory: integer("track_inventory", { mode: "boolean" }).notNull().default(true),
    continueSelling: integer("continue_selling", { mode: "boolean" }).notNull().default(false),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    publishedAt: integer("published_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => [
    index("products_status_idx").on(t.status),
    index("products_category_idx").on(t.categoryId),
    index("products_vendor_idx").on(t.vendor),
  ],
);

/** Size/grind options for a product, e.g. "100g" / "250g" / "500g". */
export const productVariants = sqliteTable(
  "product_variants",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    /** Stable key used in cart lines and variantImages: "250g", "coarse". */
    key: text("key").notNull(),
    label: text("label", { mode: "json" }).$type<Localized>().notNull(),
    /** Optional per-variant price override; falls back to product.price. */
    price: integer("price", { mode: "number" }),
    stock: integer("stock", { mode: "number" }).notNull().default(0),
    sku: text("sku"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("variants_product_idx").on(t.productId),
    // a product cannot repeat a variant key
    unique("variants_product_key_unique").on(t.productId, t.key),
  ],
);

/* ------------------------------------------------------------------ */
/* Customers + behaviour                                               */
/* ------------------------------------------------------------------ */

/**
 * One record per buyer, keyed by phone (the only identifier the COD
 * checkout insists on). Email is optional but unique when present.
 * ordersCount / totalSpent are denormalised for fast admin lists and are
 * refreshed whenever an order is placed or a demo dataset is seeded.
 */
export const customers = sqliteTable(
  "customers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    email: text("email").unique(),
    phone: text("phone").notNull().unique(),
    address: text("address"),
    city: text("city"),
    province: text("province"),
    postalCode: text("postal_code"),
    locale: text("locale").notNull().default("en"),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    notes: text("notes"),
    marketingOptIn: integer("marketing_opt_in", { mode: "boolean" })
      .notNull()
      .default(false),
    ordersCount: integer("orders_count", { mode: "number" }).notNull().default(0),
    totalSpent: integer("total_spent", { mode: "number" }).notNull().default(0),
    firstOrderAt: integer("first_order_at", { mode: "timestamp" }),
    lastOrderAt: integer("last_order_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => [
    index("customers_last_order_idx").on(t.lastOrderAt),
    index("customers_spent_idx").on(t.totalSpent),
  ],
);

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

export const orderStatuses = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const paymentStatuses = [
  "pending",
  "paid",
  "partially_refunded",
  "refunded",
] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const fulfillmentStatuses = [
  "unfulfilled",
  "partial",
  "fulfilled",
  "restocked",
] as const;
export type FulfillmentStatus = (typeof fulfillmentStatuses)[number];

export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** Human-readable code shown to the customer, e.g. "IRZA-1042". */
    code: text("code").notNull().unique(),
    status: text("status")
      .$type<OrderStatus>()
      .notNull()
      .default("pending"),
    customerId: integer("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    /** online | whatsapp | instagram | pos — where the order came from. */
    channel: text("channel").notNull().default("online"),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    address: text("address").notNull(),
    city: text("city").notNull(),
    province: text("province").notNull(),
    postalCode: text("postal_code"),
    notes: text("notes"),
    paymentMethod: text("payment_method")
      .$type<"cod">()
      .notNull()
      .default("cod"),
    paymentStatus: text("payment_status")
      .$type<PaymentStatus>()
      .notNull()
      .default("pending"),
    fulfillmentStatus: text("fulfillment_status")
      .$type<FulfillmentStatus>()
      .notNull()
      .default("unfulfilled"),
    discountCode: text("discount_code"),
    discountTotal: money("discount_total").notNull().default(0),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    archived: integer("archived", { mode: "boolean" }).notNull().default(false),
    subtotal: money("subtotal"),
    shippingFee: money("shipping_fee").notNull().default(0),
    total: money("total"),
    locale: text("locale").notNull().default("en"),
    /** Set once the WhatsApp confirmation link for this order was opened. */
    whatsappSentAt: integer("whatsapp_sent_at", { mode: "timestamp" }),
    paidAt: integer("paid_at", { mode: "timestamp" }),
    fulfilledAt: integer("fulfilled_at", { mode: "timestamp" }),
    cancelledAt: integer("cancelled_at", { mode: "timestamp" }),
    trackingNumber: text("tracking_number"),
    trackingUrl: text("tracking_url"),
    ...timestamps,
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_created_idx").on(t.createdAt),
    index("orders_customer_idx").on(t.customerId),
    index("orders_payment_idx").on(t.paymentStatus),
    index("orders_fulfillment_idx").on(t.fulfillmentStatus),
  ],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    variantKey: text("variant_key"),
    /** Snapshot of the localized product name at purchase time. */
    nameSnapshot: text("name_snapshot", { mode: "json" }).$type<Localized>().notNull(),
    variantSnapshot: text("variant_snapshot", { mode: "json" }).$type<Localized>(),
    imageSnapshot: text("image_snapshot"),
    unitPrice: money("unit_price"),
    quantity: integer("quantity", { mode: "number" }).notNull(),
    lineTotal: money("line_total"),
    ...timestamps,
  },
  (t) => [
    index("order_items_order_idx").on(t.orderId),
    // Order creation batches catalog lookups and stock aggregation by product.
    index("order_items_product_idx").on(t.productId),
  ],
);

/** Every customer touchpoint — page views, carts, checkouts, WhatsApp clicks. */
export const customerEvents = sqliteTable(
  "customer_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    customerId: integer("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    orderId: integer("order_id").references(() => orders.id, {
      onDelete: "set null",
    }),
    /** Anonymous browser session, used for funnel + abandoned checkout. */
    sessionId: text("session_id"),
    type: text("type").notNull(),
    label: text("label"),
    /** Free-form payload: product slug, value, city, path, etc. */
    metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index("events_customer_idx").on(t.customerId),
    index("events_created_idx").on(t.createdAt),
    index("events_type_idx").on(t.type),
    index("events_session_idx").on(t.sessionId),
  ],
);

/** Human-readable order timeline (status changes, notes, payment, WhatsApp). */
export const orderEvents = sqliteTable(
  "order_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    message: text("message").notNull(),
    /** system | admin | customer | whatsapp */
    actor: text("actor").notNull().default("system"),
    metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("order_events_order_idx").on(t.orderId)],
);

/* ------------------------------------------------------------------ */
/* Discounts + store settings                                          */
/* ------------------------------------------------------------------ */

export const discountTypes = ["percentage", "fixed", "free_shipping"] as const;
export type DiscountType = (typeof discountTypes)[number];

export const discounts = sqliteTable(
  "discounts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    code: text("code").notNull().unique(),
    description: text("description"),
    type: text("type").$type<DiscountType>().notNull().default("percentage"),
    /** Percent for percentage; PKR for fixed; ignored for free shipping. */
    value: integer("value", { mode: "number" }).notNull().default(0),
    minSubtotal: integer("min_subtotal", { mode: "number" }).notNull().default(0),
    usageLimit: integer("usage_limit", { mode: "number" }),
    usedCount: integer("used_count", { mode: "number" }).notNull().default(0),
    /** active | scheduled | expired | draft */
    status: text("status")
      .$type<"active" | "scheduled" | "expired" | "draft">()
      .notNull()
      .default("active"),
    startsAt: integer("starts_at", { mode: "timestamp" }),
    endsAt: integer("ends_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => [index("discounts_status_idx").on(t.status)],
);

/* ------------------------------------------------------------------ */
/* Offers + visitor intelligence                                       */
/* ------------------------------------------------------------------ */

export const offerTypes = [
  "bundle",
  "flash_sale",
  "free_shipping",
  "percentage",
  "fixed",
  "bogo",
  "gift",
  "first_order",
  "referral",
] as const;
export type OfferType = (typeof offerTypes)[number];

export const offers = sqliteTable(
  "offers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    description: text("description"),
    type: text("type").$type<OfferType>().notNull().default("percentage"),
    /** Optional checkout code. Bundle/flash offers can run code-free. */
    code: text("code").unique(),
    /** Percent, PKR amount, or bundle price depending on type. */
    value: integer("value", { mode: "number" }).notNull().default(0),
    minSubtotal: integer("min_subtotal", { mode: "number" }).notNull().default(0),
    /** Product ids included in a combined pack. */
    bundleProductIds: text("bundle_product_ids", { mode: "json" })
      .$type<number[]>()
      .notNull()
      .default([]),
    bundlePrice: integer("bundle_price", { mode: "number" }),
    giftProductId: integer("gift_product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    startsAt: integer("starts_at", { mode: "timestamp" }),
    endsAt: integer("ends_at", { mode: "timestamp" }),
    usageLimit: integer("usage_limit", { mode: "number" }),
    usedCount: integer("used_count", { mode: "number" }).notNull().default(0),
    status: text("status")
      .$type<"active" | "scheduled" | "expired" | "draft">()
      .notNull()
      .default("active"),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    bannerText: text("banner_text"),
    /** gold | green | red | neutral */
    accent: text("accent").notNull().default("gold"),
    ...timestamps,
  },
  (t) => [index("offers_status_idx").on(t.status), index("offers_type_idx").on(t.type)],
);

/**
 * Anonymous storefront visitor, keyed by the browser session id.
 * Email becomes available when the visitor accepts Google One Tap or
 * submits the email capture form. No Google cookies are read directly.
 */
export const visitors = sqliteTable(
  "visitors",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    sessionId: text("session_id").notNull().unique(),
    email: text("email"),
    name: text("name"),
    googleSub: text("google_sub").unique(),
    customerId: integer("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    locale: text("locale").notNull().default("en"),
    firstLandingPage: text("first_landing_page"),
    lastPage: text("last_page"),
    referrer: text("referrer"),
    device: text("device").notNull().default("desktop"),
    eventsCount: integer("events_count", { mode: "number" }).notNull().default(0),
    interestScore: integer("interest_score", { mode: "number" }).notNull().default(0),
    consent: integer("consent", { mode: "boolean" }).notNull().default(false),
    emailSource: text("email_source"),
    firstSeenAt: integer("first_seen_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    lastSeenAt: integer("last_seen_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index("visitors_email_idx").on(t.email),
    index("visitors_last_seen_idx").on(t.lastSeenAt),
    index("visitors_score_idx").on(t.interestScore),
  ],
);

/** Single row (id = 1) with the storefront's operational settings. */
export const storeSettings = sqliteTable("store_settings", {
  id: integer("id").primaryKey().default(1),
  storeName: text("store_name").notNull().default("IRZA Spices"),
  email: text("email").notNull().default("hello@irza.pk"),
  phone: text("phone").notNull().default("+92 300 01234567"),
  whatsapp: text("whatsapp").notNull().default("9230001234567"),
  address: text("address").notNull().default("Shop 12, Bukhari Commercial, Phase VI, DHA"),
  city: text("city").notNull().default("Karachi"),
  province: text("province").notNull().default("Sindh"),
  currency: text("currency").notNull().default("PKR"),
  shippingFee: integer("shipping_fee", { mode: "number" }).notNull().default(250),
  freeShippingThreshold: integer("free_shipping_threshold", { mode: "number" })
    .notNull()
    .default(3000),
  codEnabled: integer("cod_enabled", { mode: "boolean" }).notNull().default(true),
  announcement: text("announcement"),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* ------------------------------------------------------------------ */
/* Admin auth                                                          */
/* ------------------------------------------------------------------ */

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  /** scrypt hash, formatted as `salt:hex`. */
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull().default("IRZA Admin"),
  role: text("role")
    .$type<"owner" | "staff">()
    .notNull()
    .default("owner"),
  ...timestamps,
});

/** Opaque session tokens for the admin dashboard (httpOnly cookie). */
export const adminSessions = sqliteTable(
  "admin_sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    adminId: integer("admin_id")
      .notNull()
      .references(() => admins.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("sessions_admin_idx").on(t.adminId)],
);

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type Localized = { en: string; ur?: string };

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variants: many(productVariants),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
  events: many(customerEvents),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  items: many(orderItems),
  events: many(orderEvents),
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const customerEventsRelations = relations(customerEvents, ({ one }) => ({
  customer: one(customers, {
    fields: [customerEvents.customerId],
    references: [customers.id],
  }),
  order: one(orders, {
    fields: [customerEvents.orderId],
    references: [orders.id],
  }),
}));

export const orderEventsRelations = relations(orderEvents, ({ one }) => ({
  order: one(orders, {
    fields: [orderEvents.orderId],
    references: [orders.id],
  }),
}));

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type OrderItem = typeof orderItems.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;
export type CustomerEvent = typeof customerEvents.$inferSelect;
export type NewCustomerEvent = typeof customerEvents.$inferInsert;
export type OrderEvent = typeof orderEvents.$inferSelect;
export type NewOrderEvent = typeof orderEvents.$inferInsert;
export type Discount = typeof discounts.$inferSelect;
export type NewDiscount = typeof discounts.$inferInsert;
export type StoreSettings = typeof storeSettings.$inferSelect;
export type Offer = typeof offers.$inferSelect;
export type NewOffer = typeof offers.$inferInsert;
export type Visitor = typeof visitors.$inferSelect;
export type NewVisitor = typeof visitors.$inferInsert;
export type Admin = typeof admins.$inferSelect;
