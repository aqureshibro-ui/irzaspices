import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getSession } from "@/lib/admin/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

function LoginSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-sm animate-pulse">
        <div className="mx-auto h-12 w-12 rounded-xl bg-surface-2" />
        <div className="mx-auto mt-4 h-7 w-40 rounded bg-surface-2" />
        <div className="mt-8 rounded-3xl border border-border bg-surface p-6">
          <div className="h-11 w-full rounded-full bg-surface-2" />
          <div className="mt-4 h-11 w-full rounded-full bg-surface-2" />
          <div className="mt-6 h-12 w-full rounded-full bg-surface-2" />
        </div>
      </div>
    </div>
  );
}

/**
 * Session gate. Lives behind its own <Suspense> boundary because
 * `connection()` opts the route out of prerendering (Cache Components).
 */
async function LoginGate() {
  await connection();
  const admin = await getSession();
  if (admin) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-fg text-[15px] font-semibold text-bg">
            I
          </span>
          <h1 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] text-fg">IRZA Admin</h1>
          <p className="mt-1.5 text-[12.5px] text-fg-subtle">Sign in to manage orders &amp; stock</p>
        </div>
        <div className="admin-card p-6">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-fg-subtle">
          Sessions expire after 7 days · HTTPS only in production
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginGate />
    </Suspense>
  );
}
