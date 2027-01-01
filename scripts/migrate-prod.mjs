/**
 * Idempotent production schema migration (runs on Vercel builds via the
 * `vercel-build` package.json hook).
 *
 * Applies drizzle/0003_order_items_product_idx.sql and verifies the index
 * exists. Exits non-zero if verification fails, which fails the deployment
 * build so a broken migration can never ship silently.
 *
 * Local runs default to the file:./data/irza.db database.
 */
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const url =
  process.env.TURSO_DATABASE_URL ||
  process.env.DATABASE_URL ||
  "file:./data/irza.db";
const authToken =
  process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN || undefined;

const client = createClient({ url, authToken });

const sql = readFileSync(
  path.join(root, "drizzle", "0003_order_items_product_idx.sql"),
  "utf8"
);

console.log(`[migrate] applying 0003 against ${url.split("?")[0]} ...`);
await client.executeMultiple(sql);

const result = await client.execute(
  "SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'order_items'"
);
const indexes = result.rows.map((row) => String(row.name));
console.log(`[migrate] order_items indexes: ${indexes.join(", ") || "(none)"}`);

if (!indexes.includes("order_items_product_idx")) {
  console.error("[migrate] FATAL: order_items_product_idx missing after apply");
  process.exit(1);
}

console.log("[migrate] OK: 0003 applied and verified.");
