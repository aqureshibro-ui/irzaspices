import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

/**
 * Newsletter opt-in. No newsletter table yet — accepts and acknowledges;
 * wire to your ESP (Resend/Mailchimp) here when ready.
 */
export async function POST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid email" },
      { status: 400 }
    );
  }

  // TODO: forward parsed.data.email to your email provider.
  return NextResponse.json({ ok: true });
}
