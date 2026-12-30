"use client";

/**
 * First-party storefront analytics.
 *
 * Identity is a random session id kept in localStorage — no third-party
 * cookies are read. The id is attached to every event so the admin can
 * rebuild a visitor's journey and spot drop-off points.
 */

const SESSION_KEY = "irza-session";
export const EMAIL_CAPTURED_KEY = "irza-email-captured";

export type TrackPayload = {
  type:
    | "page_view"
    | "product_view"
    | "search"
    | "add_to_cart"
    | "checkout_started"
    | "checkout_completed"
    | "order_placed"
    | "whatsapp_clicked"
    | "email_captured"
    | string;
  label?: string;
  path?: string;
  productSlug?: string;
  productName?: string;
  value?: number;
  locale?: "en" | "ur";
  customerId?: number;
  orderId?: number;
  metadata?: Record<string, unknown>;
};

export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const generated = `s_${crypto.randomUUID()}`;
    window.localStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    // Private mode / storage disabled: keep the page working, just untracked.
    return "";
  }
}

export function hasCapturedEmail(): boolean {
  try {
    return window.localStorage.getItem(EMAIL_CAPTURED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markEmailCaptured(): void {
  try {
    window.localStorage.setItem(EMAIL_CAPTURED_KEY, "1");
  } catch {
    // ignore
  }
}

/** Fire-and-forget event; never blocks the UI or throws at the caller. */
export function trackEvent(payload: TrackPayload): void {
  if (typeof window === "undefined") return;
  const sessionId = getSessionId();
  if (!sessionId) return;

  const body = JSON.stringify({
    sessionId,
    locale: document.documentElement.lang === "ur" ? "ur" : "en",
    path: window.location.pathname + window.location.search,
    referrer: document.referrer || undefined,
    ...payload,
  });

  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never break the storefront.
  }
}
