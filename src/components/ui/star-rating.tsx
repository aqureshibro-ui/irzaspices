import { cn } from "@/lib/utils";

/** Reusable star rating. Renders as an accessible image. */
export function StarRating({
  value,
  size = "sm",
  className,
  label,
}: {
  value: number;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  const dimension = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <div
      className={cn("flex gap-0.5 text-gold", className)}
      role="img"
      aria-label={label ?? `${value} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={cn(dimension, i < value ? "fill-current" : "fill-none stroke-current")}
          strokeWidth={1.5}
          aria-hidden
        >
          <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.2 6L12 16.8 6.5 19.6l1.2-6L3.2 9.4l6.1-.8L12 3Z" />
        </svg>
      ))}
    </div>
  );
}
