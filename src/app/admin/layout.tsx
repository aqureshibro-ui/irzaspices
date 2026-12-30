import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense, type ReactNode } from "react";
import { ThemeProvider, themeInitScript } from "@/components/providers/theme";
import "../globals.css";

const inter = localFont({
  src: "../fonts/inter-latin-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const fraunces = localFont({
  src: "../fonts/fraunces-latin-var.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const bebas = localFont({
  src: "../fonts/bebas-neue-latin-400.woff2",
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
  fallback: ["Arial Narrow", "Haettenschweiler", "sans-serif"],
});

const dmMono = localFont({
  src: [
    { path: "../fonts/dm-mono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/dm-mono-latin-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-dm-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

export const metadata: Metadata = {
  title: { template: "%s · IRZA Admin", default: "IRZA Admin" },
  robots: { index: false, follow: false },
};

/** Admin root layout: html shell only — the session gate lives in (dashboard). */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} ${bebas.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      {/*
        suppressHydrationWarning: browser extensions (e.g. shortcut listeners)
        inject attributes such as `cz-shortcut-listen` on <body> before React
        hydrates, which otherwise raises a false hydration-mismatch error.
      */}
      <body className="bg-bg text-fg antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <Suspense
            fallback={
              <div className="admin-shell flex min-h-screen animate-pulse">
                <div className="hidden w-[244px] border-e border-border bg-bg-elevated lg:block" />
                <div className="flex-1 p-8">
                  <div className="h-10 w-56 rounded-lg bg-surface-2" />
                  <div className="mt-3 h-4 w-80 rounded bg-surface-2" />
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-32 rounded-xl bg-surface-2" />
                    ))}
                  </div>
                  <div className="mt-6 h-72 rounded-xl bg-surface-2" />
                </div>
              </div>
            }
          >
            {children}
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
