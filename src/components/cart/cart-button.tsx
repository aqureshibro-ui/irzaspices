"use client";

import { cn } from "@/lib/utils";

export function CartButton({
  count,
  label,
  onClick,
  className,
}: {
  count: number;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} (${count})`}
      className={cn(
        "relative flex h-10 w-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-2",
        count > 0 && "animate-wiggle",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden
      >
        <path d="M6 7h12l-1 13H7L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-[#14201a]">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
