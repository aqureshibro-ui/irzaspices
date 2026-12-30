import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * Singleton Drizzle client backed by libSQL / Turso.
 *
 * In production (e.g. Vercel), set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.
 * For local development, DATABASE_URL=file:./data/irza.db uses a local libSQL
 * file. Stashing the connection on globalThis avoids leaking clients across
 * Next.js HMR rebuilds.
 */

const url =
  process.env.TURSO_DATABASE_URL ??
  process.env.DATABASE_URL ??
  "file:./data/irza.db";

const authToken = process.env.TURSO_AUTH_TOKEN;

function createConnection(): LibSQLDatabase<typeof schema> {
  const client: Client = createClient({ url, authToken });
  return drizzle(client, { schema });
}

const globalForDb = globalThis as unknown as {
  __irzaDb?: ReturnType<typeof createConnection>;
};

export const db: LibSQLDatabase<typeof schema> =
  globalForDb.__irzaDb ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__irzaDb = db;
}
