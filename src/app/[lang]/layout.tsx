import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, dir, getLocale } from "@/lib/i18n/dictionaries";
import { SiteShell } from "@/components/layout/site-shell";
import "../globals.css";

// Fonts are self-hosted (see `./fonts`) so builds never depend on
// fonts.googleapis.com, which is what broke Turbopack's font resolution.
const fraunces = localFont({
  src: "../fonts/fraunces-latin-var.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const inter = localFont({
  src: "../fonts/inter-latin-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const nastaliq = localFont({
  src: "../fonts/noto-nastaliq-urdu-arabic-var.woff2",
  weight: "400 700",
  variable: "--font-nastaliq",
  display: "swap",
  preload: false,
  fallback: ["Noto Nastaliq Urdu", "serif"],
});

// The hero's voice: condensed caps, a marker script and a mono reading voice
const bebas = localFont({
  src: "../fonts/bebas-neue-latin-400.woff2",
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
  preload: false,
  fallback: ["Arial Narrow", "Haettenschweiler", "sans-serif"],
});

const marker = localFont({
  src: "../fonts/permanent-marker-latin-400.woff2",
  weight: "400",
  variable: "--font-marker",
  display: "swap",
  preload: false,
  fallback: ["Segoe Print", "cursive"],
});

const dmMono = localFont({
  src: [
    { path: "../fonts/dm-mono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/dm-mono-latin-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-dm-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF6EA" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1512" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const siteUrl = process.env.SITE_URL ?? "https://irzaspices.vercel.app";
  const locale = await getLocale();
  return {
    metadataBase: new URL(siteUrl),
    title: `${dict.brand.name} — ${dict.brand.tagline}`,
    description: dict.brand.claim,
    // Google Search Console verification
    verification: { google: "YOUR_GOOGLE_SITE_VERIFICATION_CODE" },
    // AOE (Artificial Optimization Engine) schema.org Organization markup will be rendered in components
    // Bing-specific SEO meta tags
    keywords: [
      "organic spices", "pakistani spices", "garam masala", "turmeric powder",
      "black pepper", "cumin powder", "fennel seeds", "chilli flakes",
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: "index, follow",
    },
    openGraph: {
      siteName: dict.brand.name,
      type: "website",
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      images: [{ url: "/photos/spices-flatlay.jpg", width: 1200, height: 630, alt: dict.brand.name }],
    },
    twitter: {
      card: "summary_large_image",
      images: ["/photos/spices-flatlay.jpg"],
    },
    alternates: {
      languages: { en: "/en", ur: "/ur" },
    },
  };
}

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ur" }];
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary();
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={dir[locale]}
      suppressHydrationWarning
      className={
        locale === "ur"
          ? `${fraunces.variable} ${inter.variable} ${nastaliq.variable}`
          : `${fraunces.variable} ${inter.variable} ${bebas.variable} ${marker.variable} ${dmMono.variable}`
      }
    >
      {/*
        suppressHydrationWarning: browser extensions (e.g. shortcuts listeners)
        inject attributes such as `cz-shortcut-listen` on <body> before React
        hydrates, which otherwise raises a false hydration-mismatch error.
      */}
      <body
        className="min-h-dvh bg-bg text-fg antialiased"
        suppressHydrationWarning
      >
        <SiteShell dict={dict} locale={locale}>{children}</SiteShell>
      </body>
    </html>
  );
}
