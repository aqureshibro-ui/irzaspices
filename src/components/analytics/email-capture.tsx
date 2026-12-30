"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Mail, X } from "lucide-react";
import { useCart } from "@/store/cart";
import {
  getSessionId,
  hasCapturedEmail,
  markEmailCaptured,
  trackEvent,
} from "@/lib/analytics";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type GoogleIdentity = {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    context?: "signin" | "signup" | "use";
  }) => void;
  prompt: () => void;
  cancel: () => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

async function capture(payload: Record<string, unknown>) {
  const response = await fetch("/api/visitors/capture", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: getSessionId(), ...payload }),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? "Could not save your email.");
  }
  markEmailCaptured();
  trackEvent({ type: "email_captured", label: "Email capture" });
}

/**
 * Google One Tap — renders only when a client id is configured.
 * The credential is verified server-side before any email is stored.
 */
export function GoogleEmailCapture() {
  useEffect(() => {
    if (!CLIENT_ID || hasCapturedEmail()) return;
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (!window.google) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        auto_select: false,
        cancel_on_tap_outside: true,
        context: "use",
        callback: ({ credential }) => {
          if (!credential) return;
          void capture({ credential, source: "google_one_tap", consent: false }).catch(() => {});
          window.google?.accounts.id.cancel();
        },
      });
      window.google.accounts.id.prompt();
    };
    document.head.appendChild(script);
    return () => {
      script.remove();
      window.google?.accounts.id.cancel();
    };
  }, []);

  return null;
}

/**
 * Fallback email capture shown once a visitor shows real intent (cart items).
 * Deliberately lightweight: one field, explicit consent, remembers dismissal.
 */
export function EmailCapturePrompt({ locale }: { locale: string }) {
  const items = useCart((state) => state.items);
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (items.length === 0) return;
    if (hasCapturedEmail()) return;
    try {
      if (window.sessionStorage.getItem("irza-email-dismissed") === "1") return;
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => setVisible(true), 6000);
    return () => window.clearTimeout(timer);
  }, [items.length]);

  if (!visible) return null;
  const urdu = locale === "ur";

  function dismiss() {
    try {
      window.sessionStorage.setItem("irza-email-dismissed", "1");
    } catch {
      // ignore
    }
    setVisible(false);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!consent) {
      setError(urdu ? "براہ کرم رضامندی دیں۔" : "Please tick the consent box first.");
      return;
    }
    setStatus("saving");
    setError(null);
    try {
      await capture({ email, consent: true, source: "email_form", locale });
      setStatus("done");
      window.setTimeout(() => setVisible(false), 1800);
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not save your email.");
    }
  }

  return (
    <div className="fixed bottom-4 start-4 z-40 w-[min(21rem,calc(100vw-2rem))] rounded-2xl border border-border bg-bg-elevated/95 p-4 shadow-xl backdrop-blur-xl">
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="absolute end-2.5 top-2.5 rounded-md p-1 text-fg-subtle transition-colors hover:text-fg"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {status === "done" ? (
        <p className="flex items-center gap-2 py-2 text-sm font-medium text-brand">
          <Check className="h-4 w-4" /> {urdu ? "شکریہ، محفوظ ہو گیا۔" : "Saved. We'll be in touch."}
        </p>
      ) : (
        <form onSubmit={submit}>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] text-gold uppercase">
            <Mail className="h-3 w-3" /> IRZA insider
          </p>
          <p className="mt-2 pe-4 text-sm leading-snug font-medium text-fg">
            {urdu
              ? "نئی آمد اور فلیش سیل کی اطلاع اپنے ای میل پر حاصل کریں۔"
              : "Get restock alerts and early access to flash sales."}
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[12.5px] text-fg outline-none placeholder:text-fg-subtle focus:border-brand"
            />
            <button
              type="submit"
              disabled={status === "saving"}
              className="rounded-lg bg-brand px-3 py-1.5 text-[12px] font-semibold text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {status === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : urdu ? "جوڑیں" : "Join"}
            </button>
          </div>
          <label className="mt-2.5 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-fg-subtle">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-0.5 h-3 w-3 accent-brand"
            />
            <span>
              {urdu
                ? "میں IRZA کی ای میلز وصول کرنے پر رضامند ہوں۔"
                : "I agree to receive occasional IRZA emails. Unsubscribe anytime."}
            </span>
          </label>
          {error && <p role="alert" className="mt-1.5 text-[10.5px] text-danger">{error}</p>}
        </form>
      )}
    </div>
  );
}
