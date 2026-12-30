"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

/**
 * Records a first-party page view for every storefront navigation.
 * Mounted once in the site shell, so it also covers client-side routing.
 */
export function VisitorTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;

    if (pathname.includes("/checkout")) {
      trackEvent({ type: "checkout_started", label: "Checkout", path: pathname });
      return;
    }
    trackEvent({ type: "page_view", label: pathname, path: pathname });
  }, [pathname]);

  return null;
}
