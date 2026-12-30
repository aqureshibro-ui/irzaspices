import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-5 px-4 text-center">
      <p className="heading-riot text-[clamp(5rem,14vw,9rem)] leading-none text-gold">404</p>
      <h1 className="heading-riot text-[clamp(2rem,4vw,2.8rem)] leading-[0.95]">Page not found</h1>
      <p className="text-fg-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Link
        href="/"
        className="rounded-full bg-brand px-6 py-3 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-strong"
      >
        Back home
      </Link>
    </div>
  );
}
