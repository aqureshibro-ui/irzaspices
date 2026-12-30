import { NextResponse, type NextRequest } from "next/server";
import { connection } from "next/server";
import { and, asc, desc, gte, like, lte, or, sql, type SQL } from "drizzle-orm";
import { getSession } from "@/lib/admin/auth";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema";

function csv(value: unknown): string {
  const text = value == null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: NextRequest) {
  await connection();
  const admin = await getSession();
  if (!admin) return new NextResponse("Unauthorized", { status: 401 });

  const params = request.nextUrl.searchParams;
  const tab = params.get("tab") ?? "all";
  const query = (params.get("q") ?? "").trim();
  const sort = params.get("sort") ?? "spent";
  const atRiskCutoff = new Date(Date.now() - 45 * 86_400_000);

  const conditions: SQL[] = [];
  if (query) {
    const term = `%${query.replaceAll("%", "").replaceAll("_", "")}%`;
    const search = or(
      like(customers.name, term),
      like(customers.email, term),
      like(customers.phone, term),
      like(customers.city, term)
    );
    if (search) conditions.push(search);
  }
  if (tab === "new") conditions.push(sql`${customers.ordersCount} <= 1`);
  if (tab === "returning") conditions.push(gte(customers.ordersCount, 2));
  if (tab === "vip") conditions.push(sql`(${customers.totalSpent} >= 20000 OR ${customers.ordersCount} >= 4)`);
  if (tab === "at-risk") {
    conditions.push(and(gte(customers.ordersCount, 1), lte(customers.lastOrderAt, atRiskCutoff))!);
  }

  const orderBy =
    sort === "orders"
      ? desc(customers.ordersCount)
      : sort === "recent"
        ? desc(customers.lastOrderAt)
        : sort === "name"
          ? asc(customers.name)
          : desc(customers.totalSpent);

  const rows = await db
    .select()
    .from(customers)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(orderBy);

  const header = [
    "Name",
    "Phone",
    "Email",
    "City",
    "Province",
    "Address",
    "Orders",
    "Total Spent",
    "AOV",
    "First Order",
    "Last Order",
    "Tags",
    "Marketing",
  ];
  const lines = rows.map((c) =>
    [
      c.name,
      c.phone,
      c.email,
      c.city,
      c.province,
      c.address,
      c.ordersCount,
      c.totalSpent,
      c.ordersCount ? Math.round(c.totalSpent / c.ordersCount) : 0,
      c.firstOrderAt?.toISOString(),
      c.lastOrderAt?.toISOString(),
      c.tags.join(", "),
      c.marketingOptIn ? "yes" : "no",
    ]
      .map(csv)
      .join(",")
  );

  const body = `\uFEFF${header.map(csv).join(",")}\n${lines.join("\n")}`;
  return new NextResponse(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="irza-customers-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
