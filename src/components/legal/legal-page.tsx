import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

export type LegalSection = {
  heading: string;
  body: string[];
};

/**
 * Shared template for policy pages (shipping, returns, privacy, terms).
 * Static, readable, print-friendly — no motion beyond a single reveal.
 */
export function LegalPage({
  title,
  eyebrow,
  intro,
  updated,
  sections,
}: {
  title: string;
  eyebrow: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <Reveal>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {eyebrow}
          </p>
          <h1 className="heading-riot text-[clamp(2.6rem,5vw,3.8rem)] leading-[0.92]">
            {title}
          </h1>
          <p className="mt-4 leading-relaxed text-fg-muted">{intro}</p>
          <p className="mt-2 text-xs text-fg-subtle">{updated}</p>
        </Reveal>
      </div>

      <div className="mt-12 max-w-3xl space-y-10">
        {sections.map((s) => (
          <Reveal key={s.heading}>
            <section>
              <h2 className="heading-riot text-2xl">{s.heading}</h2>
              <div className="mt-3 space-y-3">
                {s.body.map((p, i) => (
                  <p key={i} className="leading-relaxed text-fg-muted">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16 max-w-3xl rounded-2xl border border-border bg-surface p-6">
        <p className="text-sm leading-relaxed text-fg-muted">
          Questions about this page? Write to{" "}
          <a
            href="mailto:hello@irza.pk"
            className="font-medium text-brand underline-offset-4 hover:underline"
          >
            hello@irza.pk
          </a>{" "}
          or message us on WhatsApp — we answer ourselves.
        </p>
      </Reveal>
    </div>
  );
}

export function legalMetadata(title: string, description: string): Metadata {
  return { title, description };
}

export { SectionHeading };
