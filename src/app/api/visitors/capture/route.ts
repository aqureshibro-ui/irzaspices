import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { customerEvents, customers, visitors } from "@/lib/db/schema";

const bodySchema = z.object({
  sessionId: z.string().min(8).max(100),
  email: z.string().email().max(180).optional(),
  name: z.string().max(120).optional(),
  googleSub: z.string().max(120).optional(),
  /** Google One Tap ID token; verified server-side when present. */
  credential: z.string().max(4000).optional(),
  consent: z.boolean().default(false),
  source: z.enum(["google_one_tap", "email_form", "checkout", "manual"]).default("email_form"),
  locale: z.enum(["en", "ur"]).default("en"),
});

type GooglePayload = { email?: string; name?: string; sub?: string };

/** Verify a One Tap credential against Google's tokeninfo endpoint. */
async function verifyCredential(credential: string): Promise<GooglePayload | null> {
  try {
    const response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { cache: "no-store" }
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as Record<string, string>;
    const audience = process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (audience && payload.aud !== audience) return null;
    if (payload.email_verified !== "true") return null;
    return { email: payload.email, name: payload.name, sub: payload.sub };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid capture request" }, { status: 400 });
  }
  const body = parsed.data;

  let email = body.email?.toLowerCase().trim() || null;
  let name = body.name?.trim() || null;
  let googleSub = body.googleSub?.trim() || null;

  if (body.credential) {
    const verified = await verifyCredential(body.credential);
    if (!verified?.email) {
      return NextResponse.json({ ok: false, error: "Google sign-in could not be verified" }, { status: 400 });
    }
    email = verified.email.toLowerCase();
    name = verified.name ?? name;
    googleSub = verified.sub ?? googleSub;
  }

  if (!email) {
    return NextResponse.json({ ok: false, error: "An email address is required" }, { status: 400 });
  }
  if (!body.consent && body.source !== "google_one_tap") {
    return NextResponse.json({ ok: false, error: "Consent is required to store your email" }, { status: 400 });
  }

  const now = new Date();
  const [existingCustomer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.email, email))
    .limit(1);

  const [visitor] = await db
    .select()
    .from(visitors)
    .where(eq(visitors.sessionId, body.sessionId))
    .limit(1);

  if (visitor) {
    await db
      .update(visitors)
      .set({
        email,
        name: name ?? visitor.name,
        googleSub: googleSub ?? visitor.googleSub,
        consent: true,
        emailSource: body.source,
        locale: body.locale,
        customerId: existingCustomer?.id ?? visitor.customerId,
        lastSeenAt: now,
        eventsCount: visitor.eventsCount + 1,
        interestScore: Math.min(100, visitor.interestScore + 10),
      })
      .where(eq(visitors.id, visitor.id));
  } else {
    await db.insert(visitors).values({
      sessionId: body.sessionId,
      email,
      name,
      googleSub,
      consent: true,
      emailSource: body.source,
      locale: body.locale,
      customerId: existingCustomer?.id ?? null,
      firstLandingPage: "/",
      lastPage: "/",
      eventsCount: 1,
      interestScore: 10,
      firstSeenAt: now,
      lastSeenAt: now,
    });
  }

  await db.insert(customerEvents).values({
    customerId: existingCustomer?.id ?? null,
    sessionId: body.sessionId,
    type: "email_captured",
    label: email,
    metadata: { source: body.source, consent: true },
    createdAt: now,
  });

  // Keep the customer record enriched when the visitor is also a buyer.
  if (existingCustomer && name) {
    await db
      .update(customers)
      .set({ email, updatedAt: now })
      .where(eq(customers.id, existingCustomer.id));
  }

  return NextResponse.json({ ok: true, email, name });
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST an email capture here." });
}

/** Admin GDPR-style erasure by session id. */
export async function DELETE(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ ok: false }, { status: 400 });
  await db.delete(customerEvents).where(eq(customerEvents.sessionId, sessionId));
  await db.delete(visitors).where(eq(visitors.sessionId, sessionId));
  return NextResponse.json({ ok: true });
}
