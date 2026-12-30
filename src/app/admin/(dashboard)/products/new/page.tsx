import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { PageHeader } from "../../admin-ui";
import { ProductEditor } from "../product-editor";

export const metadata: Metadata = { title: "Add product" };

function NewProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-5 w-24 rounded bg-surface-2" />
      <div className="mt-4 h-10 w-56 rounded-lg bg-surface-2" />
      <div className="mt-7 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="h-[36rem] rounded-2xl bg-surface-2" />
        <div className="h-96 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

async function NewProductContent() {
  await connection();
  const cats = await db.select().from(categories).orderBy(categories.sortOrder);

  return (
    <div>
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-muted hover:text-fg">
        ← All products
      </Link>
      <PageHeader
        eyebrow="Catalogue"
        title="Add product"
        description="Create the product first. It stays hidden as a draft until you publish it."
      />
      <div className="mt-5">
        <ProductEditor
          product={null}
          categories={cats.map((category) => ({
            id: category.id,
            name: (category.name as { en: string }).en,
          }))}
        />
      </div>
    </div>
  );
}

export default function AdminNewProductPage() {
  return (
    <Suspense fallback={<NewProductSkeleton />}>
      <NewProductContent />
    </Suspense>
  );
}
