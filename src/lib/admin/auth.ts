import { scryptSync, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { admins, adminSessions } from "@/lib/db/schema";

export const SESSION_COOKIE = "irza_admin_session";
const SESSION_DAYS = 7;

/** scrypt hash formatted as `salt:hex` (matches schema comment). */
export function hashPassword(password: string, salt?: string): string {
  const s = salt ?? randomBytes(16).toString("hex");
  const hash = scryptSync(password, s, 64).toString("hex");
  return `${s}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export type AdminUser = {
  id: number;
  email: string;
  name: string;
  role: "owner" | "staff";
};

/** Create a DB session + set the httpOnly cookie. Returns the admin. */
export async function createSession(email: string, password: string): Promise<AdminUser | null> {
  const [admin] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email.toLowerCase().trim()))
    .limit(1);

  if (!admin || !verifyPassword(password, admin.passwordHash)) return null;

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);

  await db.insert(adminSessions).values({
    tokenHash: sha256(token),
    adminId: admin.id,
    expiresAt,
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { id: admin.id, email: admin.email, name: admin.name, role: admin.role };
}

/** Resolve the current admin from the session cookie, or null. */
export async function getSession(): Promise<AdminUser | null> {
  // Opt out of prerendering: this reads the session cookie and compares
  // against `new Date()`, both of which are request-time values.
  await connection();
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = sha256(token);
  const [row] = await db
    .select({
      id: admins.id,
      email: admins.email,
      name: admins.name,
      role: admins.role,
      expiresAt: adminSessions.expiresAt,
    })
    .from(adminSessions)
    .innerJoin(admins, eq(adminSessions.adminId, admins.id))
    .where(and(eq(adminSessions.tokenHash, tokenHash), gt(adminSessions.expiresAt, new Date())))
    .limit(1);

  if (!row) return null;
  const { id, email, name, role } = row;
  return { id, email, name, role } as AdminUser;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(adminSessions).where(eq(adminSessions.tokenHash, sha256(token)));
  }
  store.delete(SESSION_COOKIE);
}
