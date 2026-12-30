CREATE TABLE `customer_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`customer_id` integer,
	`order_id` integer,
	`session_id` text,
	`type` text NOT NULL,
	`label` text,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `events_customer_idx` ON `customer_events` (`customer_id`);--> statement-breakpoint
CREATE INDEX `events_created_idx` ON `customer_events` (`created_at`);--> statement-breakpoint
CREATE INDEX `events_type_idx` ON `customer_events` (`type`);--> statement-breakpoint
CREATE INDEX `events_session_idx` ON `customer_events` (`session_id`);--> statement-breakpoint
CREATE TABLE `customers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text,
	`phone` text NOT NULL,
	`address` text,
	`city` text,
	`province` text,
	`postal_code` text,
	`locale` text DEFAULT 'en' NOT NULL,
	`tags` text DEFAULT '[]' NOT NULL,
	`notes` text,
	`marketing_opt_in` integer DEFAULT false NOT NULL,
	`orders_count` integer DEFAULT 0 NOT NULL,
	`total_spent` integer DEFAULT 0 NOT NULL,
	`first_order_at` integer,
	`last_order_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `customers_email_unique` ON `customers` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `customers_phone_unique` ON `customers` (`phone`);--> statement-breakpoint
CREATE INDEX `customers_last_order_idx` ON `customers` (`last_order_at`);--> statement-breakpoint
CREATE INDEX `customers_spent_idx` ON `customers` (`total_spent`);--> statement-breakpoint
CREATE TABLE `discounts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code` text NOT NULL,
	`description` text,
	`type` text DEFAULT 'percentage' NOT NULL,
	`value` integer DEFAULT 0 NOT NULL,
	`min_subtotal` integer DEFAULT 0 NOT NULL,
	`usage_limit` integer,
	`used_count` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`starts_at` integer,
	`ends_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `discounts_code_unique` ON `discounts` (`code`);--> statement-breakpoint
CREATE INDEX `discounts_status_idx` ON `discounts` (`status`);--> statement-breakpoint
CREATE TABLE `order_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`type` text NOT NULL,
	`message` text NOT NULL,
	`actor` text DEFAULT 'system' NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `order_events_order_idx` ON `order_events` (`order_id`);--> statement-breakpoint
CREATE TABLE `store_settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`store_name` text DEFAULT 'IRZA Spices' NOT NULL,
	`email` text DEFAULT 'hello@irza.pk' NOT NULL,
	`phone` text DEFAULT '+92 300 01234567' NOT NULL,
	`whatsapp` text DEFAULT '9230001234567' NOT NULL,
	`address` text DEFAULT 'Shop 12, Bukhari Commercial, Phase VI, DHA' NOT NULL,
	`city` text DEFAULT 'Karachi' NOT NULL,
	`province` text DEFAULT 'Sindh' NOT NULL,
	`currency` text DEFAULT 'PKR' NOT NULL,
	`shipping_fee` integer DEFAULT 250 NOT NULL,
	`free_shipping_threshold` integer DEFAULT 3000 NOT NULL,
	`cod_enabled` integer DEFAULT true NOT NULL,
	`announcement` text,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `customer_id` integer REFERENCES customers(id);--> statement-breakpoint
ALTER TABLE `orders` ADD `channel` text DEFAULT 'online' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_status` text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `fulfillment_status` text DEFAULT 'unfulfilled' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `discount_code` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `discount_total` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `tags` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `archived` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `paid_at` integer;--> statement-breakpoint
ALTER TABLE `orders` ADD `fulfilled_at` integer;--> statement-breakpoint
ALTER TABLE `orders` ADD `cancelled_at` integer;--> statement-breakpoint
ALTER TABLE `orders` ADD `tracking_number` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `tracking_url` text;--> statement-breakpoint
CREATE INDEX `orders_customer_idx` ON `orders` (`customer_id`);--> statement-breakpoint
CREATE INDEX `orders_payment_idx` ON `orders` (`payment_status`);--> statement-breakpoint
CREATE INDEX `orders_fulfillment_idx` ON `orders` (`fulfillment_status`);--> statement-breakpoint
ALTER TABLE `product_variants` ADD `sku` text;--> statement-breakpoint
ALTER TABLE `products` ADD `vendor` text DEFAULT 'IRZA' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `product_type` text;--> statement-breakpoint
ALTER TABLE `products` ADD `tags` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `sku` text;--> statement-breakpoint
ALTER TABLE `products` ADD `barcode` text;--> statement-breakpoint
ALTER TABLE `products` ADD `cost_per_item` integer;--> statement-breakpoint
ALTER TABLE `products` ADD `weight_grams` integer DEFAULT 250 NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `track_inventory` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `continue_selling` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `seo_title` text;--> statement-breakpoint
ALTER TABLE `products` ADD `seo_description` text;--> statement-breakpoint
ALTER TABLE `products` ADD `published_at` integer;--> statement-breakpoint
CREATE INDEX `products_vendor_idx` ON `products` (`vendor`);