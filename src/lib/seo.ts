import type { Metadata } from "next";

export function siteUrl(): string {
  return (process.env.SITE_URL ?? "https://irzaspices.vercel.app").replace(/\/$/, "");
}

export function abs(path: string): string {
  if (!path) return siteUrl();
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function localizedPath(path: string, locale: "en" | "ur"): string {
  const stripped = path.replace(/^\/(en|ur)(?=\/|$)/, "");
  const base = stripped === "" ? "" : stripped;
  return `/${locale}${base}`;
}

export type BuildMetaOpts = {
  title: string;
  description: string;
  path: string;
  locale: "en" | "ur";
  image?: string;
  type?: "website" | "article" | "product";
  noIndex?: boolean;
};

export function buildMetadata(opts: BuildMetaOpts): Metadata {
  const {
    title,
    description,
    path,
    locale,
    image,
    type = "website",
    noIndex = false,
  } = opts;

  const canonical = abs(path);
  const ogImage = abs(image ?? "/photos/spices-flatlay.jpg");
  const ogType = type === "product" ? "website" : type;

  const enPath = localizedPath(path, "en");
  const urPath = localizedPath(path, "ur");

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: abs(enPath),
        ur: abs(urPath),
        "x-default": abs(enPath),
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "IRZA",
      type: ogType,
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}