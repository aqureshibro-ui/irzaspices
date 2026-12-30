import { defineConfig } from "drizzle-kit";

const url =
  process.env.TURSO_DATABASE_URL ??
  process.env.DATABASE_URL ??
  "file:./data/irza.db";

const isRemote = url.startsWith("libsql://") || url.startsWith("https://");

const config = isRemote
  ? {
      dialect: "turso" as const,
      schema: "./src/lib/db/schema.ts",
      out: "./drizzle",
      dbCredentials: {
        url,
        authToken: process.env.TURSO_AUTH_TOKEN ?? "",
      },
      strict: true,
      verbose: true,
    }
  : {
      dialect: "sqlite" as const,
      schema: "./src/lib/db/schema.ts",
      out: "./drizzle",
      dbCredentials: {
        url,
      },
      strict: true,
      verbose: true,
    };

export default defineConfig(config);
