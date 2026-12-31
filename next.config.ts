import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    // Narrow CSP: Next.js uses inline bootstrap scripts and CSS-in-JS, so we
    // lock framing, base URI and plugins without breaking the App Router.
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
];

// Long-lived caching for immutable / rarely-changing public assets.
// /uploads files are content-hashed, so they can be cached forever;
// stable /products and /photos names get a month with stale-while-revalidate.
const staticCacheHeaders = [
  {
    source: "/uploads/:path*",
    headers: [
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ],
  },
  {
    source: "/products/:path*",
    headers: [
      {
        key: "Cache-Control",
        value: "public, max-age=2592000, stale-while-revalidate=86400",
      },
    ],
  },
  {
    source: "/photos/:path*",
    headers: [
      {
        key: "Cache-Control",
        value: "public, max-age=2592000, stale-while-revalidate=86400",
      },
    ],
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      ...staticCacheHeaders,
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  compress: true,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "animejs"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
