import { cn } from "@/lib/utils";

/**
 * The eight-petal mark, drawn once as a lens petal and repeated with a
 * rotation so the bloom stays true at every size (it matches the mark
 * printed on the pouch: eight slim petals, gold pip at the centre).
 */
const PETALS = Array.from({ length: 8 }, (_, i) => i * 45);

/** One pointed leaf petal, tip up, repeated around the centre. */
const PETAL = "M28 6.4c3.9 5.6 4.2 12.3 0 17.9-4.2-5.6-3.9-12.3 0-17.9Z";

function Bloom({ className }: { className?: string }) {
  return (
    <g className={className}>
      {PETALS.map((angle) => (
        <path key={angle} d={PETAL} transform={`rotate(${angle} 28 28)`} />
      ))}
      <circle cx="28" cy="28" r="4.6" className="fill-gold" />
    </g>
  );
}

/**
 * IRZA lockup, rebuilt from the packaging.
 *
 * - `inline` (default): bloom beside the wordmark — header, nav.
 * - `stacked`: bloom over the wordmark over "Pure Homemade Spices" — the
 *   exact arrangement on the pouch, for the footer and print contexts.
 */
export function Logo({
  className,
  variant = "inline",
  withTagline = false,
  tagline = "Pure Homemade Spices",
}: {
  className?: string;
  variant?: "inline" | "stacked";
  withTagline?: boolean;
  tagline?: string;
}) {
  if (variant === "stacked") {
    return (
      <svg
        viewBox="0 0 200 150"
        className={cn("h-auto w-32", className)}
        role="img"
        aria-label={`IRZA — ${tagline}`}
      >
        <g fill="var(--brand)" className="text-brand">
          <Bloom />
        </g>
        <text
          x="100"
          y="102"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="var(--font-inter), system-ui, sans-serif"
          fontSize="44"
          fontWeight="800"
          letterSpacing="1"
          style={{ direction: "ltr" }}
        >
          IRZA
        </text>
        {withTagline && (
          <text
            x="100"
            y="124"
            textAnchor="middle"
            fill="currentColor"
            opacity="0.72"
            fontFamily="var(--font-dm-mono), ui-monospace, monospace"
            fontSize="12"
            letterSpacing="3.4"
            style={{ direction: "ltr" }}
          >
            {tagline.toUpperCase()}
          </text>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 164 56"
      className={cn("h-10 w-auto", className)}
      role="img"
      aria-label="IRZA"
    >
      <g fill="var(--brand)">
        <Bloom />
      </g>
      <text
        x="64"
        y="39"
        fill="currentColor"
        fontFamily="var(--font-inter), system-ui, sans-serif"
        fontSize="37"
        fontWeight="800"
        letterSpacing="1.2"
        style={{ direction: "ltr" }}
      >
        IRZA
      </text>
    </svg>
  );
}

/** Symbol-only mark (footer, favicon, loading states). */
export function LogoSymbol({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={cn("h-10 w-10", className)} aria-hidden>
      <g fill="currentColor">
        <Bloom />
      </g>
    </svg>
  );
}
