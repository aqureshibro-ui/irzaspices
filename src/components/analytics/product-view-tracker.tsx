"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";

/** Fires a product_view event once per mounted product page. */
export function ProductViewTracker({
  slug,
  name,
  price,
}: {
  slug: string;
  name: string;
  price: number;
}) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackEvent({
      type: "product_view",
      label: name,
      productSlug: slug,
      productName: name,
      value: price,
    });
  }, [slug, name, price]);

  return null;
}
