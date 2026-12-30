import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const locales = ["en", "ur"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

  const staticPaths = [
    "",
    "/shop",
    "/story",
    "/why",
    "/recipes",
    "/wholesale",
    "/contact",
    "/masala",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    for (const lang of locales) {
      entries.push({
        url: `${siteUrl}/${lang}${path}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: path === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${siteUrl}/${l}${path}`])
          ),
        },
      });
    }
  }

  type ProductRow = { slug: string; updatedAt: Date | null };
  let productRows: ProductRow[] = [];
  try {
    const rows = await db
      .select({ slug: products.slug, updatedAt: products.updatedAt })
      .from(products)
      .where(eq(products.status, "active"));
    productRows = rows.map((r) => ({
      slug: r.slug,
      updatedAt: r.updatedAt ? new Date(r.updatedAt) : null,
    }));
  } catch {
    // DB unavailable during build — static entries still emitted.
  }

  for (const row of productRows) {
    for (const lang of locales) {
      entries.push({
        url: `${siteUrl}/${lang}/shop/${row.slug}`,
        lastModified: row.updatedAt ?? new Date(),
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${siteUrl}/${l}/shop/${row.slug}`])
          ),
        },
      });
    }
  }

  return entries;
}
