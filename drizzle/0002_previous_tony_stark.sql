CREATE TABLE `offers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`type` text DEFAULT 'percentage' NOT NULL,
	`code` text,
	`value` integer DEFAULT 0 NOT NULL,
	`min_subtotal` integer DEFAULT 0 NOT NULL,
	`bundle_product_ids` text DEFAULT '[]' NOT NULL,
	`bundle_price` integer,
	`gift_product_id` integer,
	`starts_at` integer,
	`ends_at` integer,
	`usage_limit` integer,
	`used_count` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`banner_text` text,
	`accent` text DEFAULT 'gold' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gift_product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `offers_code_unique` ON `offers` (`code`);--> statement-breakpoint
CREATE INDEX `offers_status_idx` ON `offers` (`status`);--> statement-breakpoint
CREATE INDEX `offers_type_idx` ON `offers` (`type`);--> statement-breakpoint
CREATE TABLE `visitors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`session_id` text NOT NULL,
	`email` text,
	`name` text,
	`google_sub` text,
	`customer_id` integer,
	`locale` text DEFAULT 'en' NOT NULL,
	`first_landing_page` text,
	`last_page` text,
	`referrer` text,
	`device` text DEFAULT 'desktop' NOT NULL,
	`events_count` integer DEFAULT 0 NOT NULL,
	`interest_score` integer DEFAULT 0 NOT NULL,
	`consent` integer DEFAULT false NOT NULL,
	`email_source` text,
	`first_seen_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `visitors_session_id_unique` ON `visitors` (`session_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `visitors_google_sub_unique` ON `visitors` (`google_sub`);--> statement-breakpoint
CREATE INDEX `visitors_email_idx` ON `visitors` (`email`);--> statement-breakpoint
CREATE INDEX `visitors_last_seen_idx` ON `visitors` (`last_seen_at`);--> statement-breakpoint
CREATE INDEX `visitors_score_idx` ON `visitors` (`interest_score`);