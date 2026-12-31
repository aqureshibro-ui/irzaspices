"use client";

import dynamic from "next/dynamic";
import { LazyMount } from "@/components/ui/lazy-mount";

/**
 * The interactive order demo pulls in the whole `stageshow` faux-UI kit
 * (~40 modules, odometer rolls, phone/window chrome). It lives far below
 * the fold, so we split its chunk and only mount it when the user scrolls
 * near. The section heading/copy stay server-rendered in the parent.
 */
const OrderDemo = dynamic(
  () =>
    import("@/components/stageshow/order-demo").then((mod) => mod.OrderDemo),
  {
    ssr: false,
    loading: () => <OrderDemoSkeleton />,
  }
);

function OrderDemoSkeleton() {
  return (
    <div
      className="flex min-h-[460px] items-center justify-center rounded-3xl border border-border bg-surface-2/60 p-6 sm:min-h-[580px]"
      aria-hidden="true"
    >
      <div className="w-full max-w-3xl animate-pulse">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-black/10 dark:bg-white/10" />
          <div className="h-4 w-40 rounded bg-black/10 dark:bg-white/10" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-bg p-4"
            >
              <div className="mx-auto mb-3 h-28 w-28 rounded-xl bg-black/10 dark:bg-white/10" />
              <div className="mx-auto mb-2 h-3 w-24 rounded bg-black/10 dark:bg-white/10" />
              <div className="mx-auto h-3 w-16 rounded bg-black/10 dark:bg-white/10" />
            </div>
          ))}
        </div>
        <div className="mx-auto mt-6 h-11 w-48 rounded-full bg-black/10 dark:bg-white/10" />
      </div>
    </div>
  );
}

export function OrderDemoLazy() {
  return (
    <LazyMount rootMargin="700px 0px" fallback={<OrderDemoSkeleton />}>
      <OrderDemo />
    </LazyMount>
  );
}
