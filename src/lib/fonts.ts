import localFont from "next/font/local";

/**
 * Shared self-hosted brand fonts for the storefront (`src/app/[lang]`) and
 * the admin console (`src/app/admin`).
 *
 * The font files live in `src/app/fonts`; this module lives in `src/lib`, so
 * the `src` paths point back at `../app/fonts/...`.
 *
 * Fonts are self-hosted so builds never depend on fonts.googleapis.com,
 * which is what broke Turbopack's font resolution.
 */

export const fraunces = localFont({
  src: "../app/fonts/fraunces-latin-var.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

export const inter = localFont({
  src: "../app/fonts/inter-latin-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const nastaliq = localFont({
  src: "../app/fonts/noto-nastaliq-urdu-arabic-var.woff2",
  weight: "400 700",
  variable: "--font-nastaliq",
  display: "swap",
  preload: false,
  fallback: ["Noto Nastaliq Urdu", "serif"],
});

// The hero's voice: condensed caps, a marker script and a mono reading voice
export const bebas = localFont({
  src: "../app/fonts/bebas-neue-latin-400.woff2",
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
  preload: false,
  fallback: ["Arial Narrow", "Haettenschweiler", "sans-serif"],
});

export const marker = localFont({
  src: "../app/fonts/permanent-marker-latin-400.woff2",
  weight: "400",
  variable: "--font-marker",
  display: "swap",
  preload: false,
  fallback: ["Segoe Print", "cursive"],
});

export const dmMono = localFont({
  src: [
    { path: "../app/fonts/dm-mono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../app/fonts/dm-mono-latin-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-dm-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});
