import { NextResponse } from "next/server";
import { connection } from "next/server";
import { desc } from "drizzle-orm";
import { getSession } from "@/lib/admin/auth";
import { db } from "@/lib/db";
import { visitors } from "@/lib/db/schema";

function csv(value: unknown): string {
  return `"${(value == null ? "" : String(value)).replaceAll('"', '""')}"`;
}

export async function GET() {
  await connection();
  const admin = await getSession();
  if (!admin) return new NextResponse("Unauthorized", { status: 401 });

  const rows = await db.select().from(visitors).orderBy(desc(visitors.lastSeenAt));
  const header = ["Email", "Name", "Session", "Source", "Device", "First Landing", "Last Page", "Events", "Interest Score", "Consent", "First Seen", "Last Seen"];
  const lines = rows.map((visitor) =>
    [
      visitor.email,
      visitor.name,
      visitor.sessionId,
      visitor.emailSource,
      visitor.device,
      visitor.firstLandingPage,
      visitor.lastPage,
      visitor.eventsCount,
      visitor.interestScore,
      visitor.consent ? "yes" : "no",
      visitor.firstSeenAt.toISOString(),
      visitor.lastSeenAt.toISOString(),
    ].map(csv).join(",")
  );
  return new NextResponse(`\uFEFF${header.map(csv).join(",")}\n${lines.join("\n")}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="irza-visitors-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
