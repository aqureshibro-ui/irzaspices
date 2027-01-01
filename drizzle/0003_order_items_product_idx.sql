-- Hand-written migration (the project's drizzle/ folder follows the
-- 000N_<name>.sql convention). Speeds up product-level order item lookups and
-- stock/analytics aggregation by product_id. order_items has no variant_id
-- column (variants are referenced by variant_key), so no variant index.
CREATE INDEX IF NOT EXISTS `order_items_product_idx` ON `order_items` (`product_id`);
