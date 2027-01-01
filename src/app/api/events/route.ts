import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { customerEvents, visitors } from "@/lib/db/schema";

const eventSchema = z.object({
  sessionId: z.string().min(8).max(100),
  type: z.string().min(2).max(60),
  label: z.string().max(300).optional(),
  path: z.string().max(500).optional(),
  referrer: z.string().max(500).optional(),
  productSlug: z.string().max(160).optional(),
  productName: z.string().max(200).optional(),
  value: z.number().finite().nonnegative().optional(),
  locale: z.enum(["en", "ur"]).optional(),
  customerId: z.number().int().positive().optional(),
  orderId: z.number().int().positive().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

/** Points added to a visitor's intent score for each interaction. */
const SCORE: Record<string, number> = {
  page_view: 1,
  product_view: 4,
  search: 3,
  add_to_cart: 12,
  checkout_started: 18,
  checkout_completed: 30,
  order_placed: 30,
  whatsapp_clicked: 5,
  email_captured: 10,
};

function deviceFrom(userAgent: string | null): string {
  if (!userAgent) return "desktop";
  if (/ipad|tablet|playbook|silk/i.test(userAgent)) return "tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(userAgent)) return "mobile";
  return "desktop";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid event" }, { status: 400 });
    }
    const event = parsed.data;
    const now = new Date();
    const device = deviceFrom(request.headers.get("user-agent"));
    const metadata = {
      ...(event.metadata ?? {}),
      ...(event.path ? { path: event.path } : {}),
      ...(event.productSlug ? { slug: event.productSlug } : {}),
      ...(event.productName ? { productName: event.productName } : {}),
      ...(event.value != null ? { value: event.value } : {}),
    };

    const [existing] = await db
      .select()
      .from(visitors)
      .where(eq(visitors.sessionId, event.sessionId))
      .limit(1);

    const scoreIncrement = SCORE[event.type] ?? 1;

    // The visitor upsert and the analytics event insert are independent (the
    // event does not reference the visitor row id), so send them in one
    // batch instead of two serial round-trips. libSQL runs the batch
    // atomically; any failure still falls through to the 500 response below.
    const visitorWrite = existing
      ? db
          .update(visitors)
          .set({
            lastPage: event.path ?? existing.lastPage,
            lastSeenAt: now,
            eventsCount: existing.eventsCount + 1,
            interestScore: Math.min(100, existing.interestScore + scoreIncrement),
            locale: event.locale ?? existing.locale,
            customerId: event.customerId ?? existing.customerId,
            device,
          })
          .where(eq(visitors.id, existing.id))
      : db.insert(visitors).values({
          sessionId: event.sessionId,
          locale: event.locale ?? "en",
          firstLandingPage: event.path ?? "/",
          lastPage: event.path ?? "/",
          referrer: event.referrer ?? null,
          device,
          eventsCount: 1,
          interestScore: scoreIncrement,
          firstSeenAt: now,
          lastSeenAt: now,
        });

    const eventWrite = db.insert(customerEvents).values({
      customerId: event.customerId ?? null,
      orderId: event.orderId ?? null,
      sessionId: event.sessionId,
      type: event.type,
      label: event.label ?? event.productName ?? event.path ?? event.type,
      metadata,
      createdAt: now,
    });

    await db.batch([visitorWrite, eventWrite]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not record event" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST visitor events here." });
}

export async function DELETE(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ ok: false }, { status: 400 });
  // Both deletes are independent; batch them in one round-trip.
  await db.batch([
    db.delete(customerEvents).where(eq(customerEvents.sessionId, sessionId)),
    db.delete(visitors).where(eq(visitors.sessionId, sessionId)),
  ]);
  return NextResponse.json({ ok: true });
}
