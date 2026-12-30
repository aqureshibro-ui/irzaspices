import { NextResponse, type NextRequest } from "next/server";

const locales = ["en", "ur"];
const defaultLocale = "en";

/**
 * Locale proxy (Next 16 replaces middleware.ts with proxy.ts).
 * - `/` → `/en`
 * - `/shop` → `/en/shop` (prefix every page route with the locale)
 * - Already-prefixed paths pass through untouched.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasLocale) return NextResponse.next();

  // Admin lives outside the locale tree.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.next();
  }

  // Static files & internal routes are handled by their own matchers;
  // this only runs for the matcher below.
  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Skip API routes, Next internals, and files with extensions.
  matcher: ["/((?!api|admin|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
