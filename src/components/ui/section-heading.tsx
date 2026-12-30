import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Section header: eyebrow, display heading, optional sub and action.
 *
 * Type is fluid rather than stepped, so a 1440px screen gets a genuinely
 * large heading without the phone inheriting it. The eyebrow carries a
 * short gold rule instead of a full-width border.
 */
export function SectionHeading({
  eyebrow,
  script,
  index,
  title,
  sub,
  align = "start",
  className,
  action,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  /** Marker-script line above the eyebrow — the hero's accent. */
  script?: string;
  /** Optional sequence number, printed as `01` after the eyebrow. */
  index?: string;
  title: ReactNode;
  sub?: string;
  align?: "start" | "center";
  className?: string;
  action?: ReactNode;
  /** Heading level — use "h1" for the primary title of a page. */
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-5 sm:mb-14",
        align === "center" && "items-center text-center",
        action && "sm:flex-row sm:items-end sm:justify-between sm:gap-10",
        className
      )}
    >
      <div className={cn("min-w-0", align === "center" && "max-w-3xl")}>
        {script && (
          <p
            className={cn(
              "script-accent -rotate-1 text-[1.6rem] sm:text-[1.9rem]",
              align === "center" && "mx-auto"
            )}
          >
            {script}
          </p>
        )}
        {(eyebrow || index) && (
          <p
            className={cn(
              "mb-4 flex items-center gap-2.5 font-riot-mono text-[9px] font-medium tracking-[0.22em] text-fg-muted uppercase",
              script && "mt-2.5",
              align === "center" && "justify-center"
            )}
          >
            <span className="h-px w-6 shrink-0 bg-gold" aria-hidden />
            {eyebrow && <span>{eyebrow}</span>}
            {index && (
              <span className="text-fg-subtle tabular-nums">/ {index}</span>
            )}
          </p>
        )}
        <Heading className="heading-riot type-section text-balance">
          {title}
        </Heading>
        {sub && (
          <p
            className={cn(
              "mt-4 max-w-[52ch] font-riot-mono text-[12.5px] leading-[1.8] text-fg-muted",
              align === "center" && "mx-auto"
            )}
          >
            {sub}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Arrow link used across sections. Sweeps its underline, moves its arrow. */
export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "arrow-link inline-flex items-center gap-2 font-riot-mono text-[10px] font-semibold tracking-[0.16em] text-brand uppercase transition-colors hover:text-fg",
        className
      )}
    >
      <span className="link-sweep">{children}</span>
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        aria-hidden
      >
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </a>
  );
}
