"use client";

import { useEffect, useState } from "react";

/**
 * SSR-safe reduced-motion detection.
 *
 * `useReducedMotion` from framer-motion returns `null` on the server and the
 * real value on the client, which makes the first client render differ from
 * the server HTML (hydration mismatch) for people who ask for reduced
 * m. This hook always reports `false` during SSR and the first client
 * render, then updates after mount — the tree stays identical.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}
