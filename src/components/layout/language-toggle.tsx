"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  defaultLocale,
  hasLocale,
  locales,
  type Locale,
} from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * The self-hosted Nastaliq face is only attached to <html> on /ur routes
 * (see src/app/[lang]/layout.tsx). Spell out system fallbacks so the label
 * still shapes correctly when the CSS variable is absent on /en pages —
 * the browser then falls back per-glyph to an Arabic system face.
 */
const NASTALIQ_FONT =
  "var(--font-nastaliq), 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif";

const LOCALE_LABEL: Record<Locale, string> = {
  en: "EN",
  ur: "اردو",
};

type LocaleOption = {
  locale: Locale;
  label: string;
  nastaliq: boolean;
};

// Config order is ["en", "ur"] — EN first, اردو second.
const OPTIONS: readonly LocaleOption[] = locales.map((locale) => ({
  locale,
  label: LOCALE_LABEL[locale],
  nastaliq: locale === "ur",
}));

/** Resolve the active locale from the first path segment. */
function getCurrentLocale(pathname: string | null): Locale {
  const firstSegment = (pathname ?? "/").split("/")[1] ?? "";
  return hasLocale(firstSegment) ? firstSegment : defaultLocale;
}

/**
 * Replace a leading locale segment, or insert one when the path is not
 * locale-prefixed. The rest of the pathname is preserved verbatim
 * (`/en/shop/x` → `/ur/shop/x`; `/` → `/en`). Query string and hash are not
 * part of `usePathname()` and are intentionally not carried across.
 */
function buildLocaleHref(pathname: string | null, target: Locale): string {
  const segments = (pathname ?? "/")
    .split("/")
    .filter((segment) => segment.length > 0);

  if (segments.length > 0 && hasLocale(segments[0] ?? "")) {
    segments[0] = target;
  } else {
    segments.unshift(target);
  }

  return `/${segments.join("/")}`;
}

export function LanguageToggle({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const currentLocale = getCurrentLocale(pathname);

  return (
    <nav
      aria-label="Language"
      className={cn(
        // Opaque surface track so the same control reads as a light chip on
        // the always-dark mobile panel and as a token pill in the header.
        "inline-flex shrink-0 select-none items-center gap-0.5 rounded-full border border-border bg-surface p-0.5",
        className
      )}
    >
      {OPTIONS.map((option) => {
        const active = option.locale === currentLocale;
        return (
          <Link
            key={option.locale}
            href={buildLocaleHref(pathname, option.locale)}
            lang={option.locale}
            aria-current={active ? "true" : undefined}
            onClick={onNavigate}
            className={cn(
              // 40px targets on phones (the mobile menu); compact 32px
              // segments (36px control) from md up in the desktop bar.
              "flex h-10 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors duration-300 focus-visible:outline-gold-bright md:h-8",
              active
                ? "bg-fg text-bg"
                : "text-fg-muted hover:bg-surface-2 hover:text-fg"
            )}
          >
            {option.nastaliq ? (
              <span
                className="text-[15px] leading-[1.5]"
                style={{ fontFamily: NASTALIQ_FONT }}
              >
                {option.label}
              </span>
            ) : (
              <span className="font-riot-mono text-[11px] font-medium leading-none tracking-[0.16em]">
                {option.label}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export default LanguageToggle;
