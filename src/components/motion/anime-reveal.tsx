"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function AnimeReveal({
  children,
  className,
  selector = "[data-anime]",
  distance = 22,
  delayStep = 65,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  selector?: string;
  distance?: number;
  delayStep?: number;
} & React.HTMLAttributes<HTMLDivElement>) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("is-visible");
      return;
    }
    const items = Array.from(node.querySelectorAll<HTMLElement>(selector));
    items.forEach((item, i) => {
      item.style.transitionDelay = `${i * delayStep}ms`;
      item.style.setProperty("--anime-distance", `${distance}px`);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        node.classList.add("is-visible");
      },
      { rootMargin: "-12% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [selector, distance, delayStep]);

  return (
    <div ref={root} className={className} {...rest} data-anime-group>
      {children}
    </div>
  );
}