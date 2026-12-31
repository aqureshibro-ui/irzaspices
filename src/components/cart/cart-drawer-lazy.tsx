"use client";

import dynamic from "next/dynamic";
import type { Dictionary } from "@/lib/i18n/dictionaries";

// The drawer is closed on first paint and opens on user interaction, so its
// framer-motion panel + cart UI can be split out of the initial bundle.
// ssr:false is safe: the closed drawer renders no visible markup.
const CartDrawer = dynamic(
  () => import("@/components/cart/cart-drawer").then((mod) => ({ default: mod.CartDrawer })),
  { ssr: false }
);

export function CartDrawerLazy({ dict }: { dict: Dictionary }) {
  return <CartDrawer dict={dict} />;
}
