import type { Dictionary } from "@/lib/i18n/dictionaries";

const CLAIM_KEYS = [
  "noFillers",
  "noColour",
  "noPreservatives",
  "smallBatch",
  "handGrounded",
] as const;

/** Infinite marquee claim strip (CSS animation, transform only). */
export function ClaimMarquee({ dict }: { dict: Dictionary }) {
  const claims = CLAIM_KEYS.map((k) => dict.marquee[k]);

  return (
    <div
      className="overflow-hidden border-b border-border bg-surface py-4"
      aria-label={dict.brand.tagline}
    >
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 gap-10 pe-10" aria-hidden={copy === 1}>
            {claims.map((claim) => (
              <span
                key={claim}
                className="flex items-center gap-10 text-sm font-semibold tracking-[0.18em] whitespace-nowrap text-fg-muted uppercase"
              >
                {claim}
                <span className="text-gold" aria-hidden>
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
