"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface LazyMountProps {
  children: ReactNode;
  /** Rendered in place of the content until it approaches the viewport. */
  fallback?: ReactNode;
  /** IntersectionObserver root margin (loads slightly before visible). */
  rootMargin?: string;
  /** Bypass the gate and render immediately. */
  eager?: boolean;
}

/**
 * Mounts heavy children only when they are close to the viewport.
 *
 * The server still renders `fallback` (which should reserve layout space);
 * the real subtree — and its JavaScript — is not created until the user
 * scrolls near it. One-shot: once revealed it stays mounted.
 */
export function LazyMount({
  children,
  fallback = null,
  rootMargin = "600px 0px",
  eager = false,
}: LazyMountProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (eager) return;
    const el = anchorRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [eager, rootMargin]);

  if (visible) return <>{children}</>;

  return (
    <div ref={anchorRef} aria-hidden="true">
      {fallback}
    </div>
  );
}
