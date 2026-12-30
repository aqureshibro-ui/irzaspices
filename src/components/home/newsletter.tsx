"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/dictionaries";

const COPY = {
  script: { en: "Join the table", ur: "ہمارے دسترخوان پر" },
  note: {
    en: "One letter a month, written by the people who grind the spice.",
    ur: "مہینے میں ایک خط، اُن لوگوں سے جو مصالحہ پیستے ہیں۔",
  },
  done: { en: "You're at the table. Check your inbox.", ur: "آپ شامل ہو گئے۔ اپنا ان باکس دیکھیں۔" },
  error: { en: "Something went wrong. Please try again.", ur: "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔" },
  placeholder: { en: "you@kitchen.com", ur: "you@kitchen.com" },
} as const;

/** Newsletter capture — a big, quiet invitation before the final green chapter. */
export function Newsletter({ dict, locale = "en" }: { dict: Dictionary; locale?: Locale }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <span
        aria-hidden
        className="pointer-events-none absolute -end-14 -bottom-24 hidden font-riot-display text-[13rem] leading-none text-fg/5 select-none sm:block sm:text-[16rem]"
      >
        IRZA
      </span>

      <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <p className="script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]">
            {COPY.script[locale]}
          </p>
          <h2 className="mt-1 heading-riot text-[clamp(2.4rem,4.8vw,3.9rem)] leading-[0.9] text-balance">
            {dict.sections.newsletterSub}
          </h2>
          <p className="mt-4 max-w-md font-riot-mono text-[11px] leading-[1.8] text-fg-muted">
            {COPY.note[locale]}
          </p>
        </div>

        <div>
          {state === "done" ? (
            <div
              aria-live="polite"
              className="flex items-center gap-3 border-2 border-brand bg-brand-soft px-5 py-4 text-brand"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand font-riot-mono text-sm text-brand-fg">
                ✓
              </span>
              <p className="font-riot-mono text-[11px] tracking-[0.06em] uppercase">
                {COPY.done[locale]}
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="group/form">
              <label htmlFor="newsletter-email" className="sr-only">
                {dict.sections.emailPlaceholder}
              </label>

              <div className="flex items-end gap-3 border-b-2 border-fg/80 pb-2 transition-colors duration-300 focus-within:border-gold">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={COPY.placeholder[locale]}
                  autoComplete="email"
                  className="h-11 flex-1 bg-transparent font-riot-mono text-[14px] text-fg outline-none placeholder:text-fg-subtle/70"
                />
                <button
                  type="submit"
                  disabled={state === "loading"}
                  className="btn-riot btn-riot-sm group shrink-0 disabled:opacity-60"
                >
                  {state === "loading" ? "…" : dict.sections.newsletterCta}
                  <span
                    aria-hidden
                    className="transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </button>
              </div>

              {state === "error" && (
                <p className="mt-3 text-sm text-danger" role="alert">
                  {COPY.error[locale]}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
