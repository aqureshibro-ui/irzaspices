import { desc, getTableColumns, sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { getSession } from "@/lib/admin/auth";

function csvCell(value: unknown): string {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  await connection();
  const admin = await getSession();
  if (!admin) return new Response("Unauthorized", { status: 401 });

  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") ?? "all";
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const payment = url.searchParams.get("payment") ?? "all";
  const fulfillment = url.searchParams.get("fulfillment") ?? "all";

  const rows = await db
    .select({
      ...getTableColumns(orders),
      itemCount: sql<number>`(select coalesce(sum(quantity), 0) from order_items where order_id = ${orders.id})`,
    })
    .from(orders)
    .orderBy(desc(orders.createdAt));

  const filtered = rows
    .filter((row) => {
      if (tab === "archived") return row.archived;
      if (row.archived) return false;
      if (tab === "open") return row.status !== "cancelled" && row.fulfillmentStatus !== "fulfilled";
      if (tab === "unfulfilled") return row.status !== "cancelled" && row.fulfillmentStatus === "unfulfilled";
      if (tab === "unpaid") return row.paymentStatus === "pending" || row.paymentStatus === "partially_refunded";
      return true;
    })
    .filter((row) =>
      query
        ? [row.code, row.customerName, row.phone, row.email ?? "", row.city, row.trackingNumber ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(query)
        : true
    )
    .filter((row) => payment === "all" || row.paymentStatus === payment)
    .filter((row) => fulfillment === "all" || row.fulfillmentStatus === fulfillment);

  const header = [
    "Order",
    "Date",
    "Customer",
    "Phone",
    "Email",
    "Address",
    "City",
    "Province",
    "Postal code",
    "Status",
    "Payment",
    "Fulfillment",
    "Channel",
    "Items",
    "Subtotal",
    "Discount",
    "Shipping",
    "Total",
    "Tracking",
  ];

  const lines = [
    header.map(csvCell).join(","),
    ...filtered.map((row) =>
      [
        row.code,
        row.createdAt.toISOString(),
        row.customerName,
        row.phone,
        row.email ?? "",
        row.address,
        row.city,
        row.province,
        row.postalCode ?? "",
        row.status,
        row.paymentStatus,
        row.fulfillmentStatus,
        row.channel,
        row.itemCount,
        row.subtotal,
        row.discountTotal,
        row.shippingFee,
        row.total,
        row.trackingNumber ?? "",
      ]
        .map(csvCell)
        .join(",")
    ),
  ];

  const date = new Date().toISOString().slice(0, 10);
  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="irza-orders-${date}.csv"`,
      "cache-control": "no-store",
    },
  });
}
