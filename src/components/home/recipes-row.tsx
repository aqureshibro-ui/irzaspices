import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/i18n/dictionaries";
import { RECIPES } from "@/lib/content/recipes";
import { pick } from "@/lib/content/landing";
import { SectionHeading, ArrowLink } from "@/components/ui/section-heading";
import { RevealGrid } from "@/components/motion/reveal";

/**
 * Blueprint 09 — the kitchen.
 * Three recipes as content marketing: each card links back to the spice
 * shelf, which is where the search traffic and the sales actually meet.
 */
export function RecipesRow({ locale }: { locale: Locale }) {
  return (
    <section id="recipes" className="border-b border-border bg-bg">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow={locale === "ur" ? "ہمارے کچن سے" : "From our kitchen"}
          title={
            locale === "ur"
              ? "جو پکایا، وہ لکھ دیا۔"
              : "What we cook with the spices we sell."
          }
          sub={
            locale === "ur"
              ? "تین سادہ پکوان جہاں مصالحہ کام کرتا ہے — ہر ایک ہماری پسائی سے جڑا ہوا۔"
              : "Three simple dishes where the spice does the work. Each one maps to what we grind."
          }
          action={<ArrowLink href={`/${locale}/recipes`}>{locale === "ur" ? "سب ترکیبیں" : "All recipes"}</ArrowLink>}
        />

        <RevealGrid className="grid gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6" stagger={0.08}>
          {RECIPES.map((recipe) => (
            <article key={recipe.slug} className="group flex flex-col">
              <Link
                href={`/${locale}/recipes`}
                className="relative block aspect-4/3 overflow-hidden rounded-2xl border border-border bg-surface-2"
              >
                <Image
                  src={`/products/${recipe.spices[0]}-macro.jpg`}
                  alt={pick(recipe.title, locale)}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                />
                <span className="grain pointer-events-none absolute inset-0" aria-hidden />
                <span className="absolute bottom-3 start-3 rounded-full bg-bg/90 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase backdrop-blur">
                  {pick(recipe.time, locale)}
                </span>
              </Link>

              <div className="mt-4 flex flex-1 flex-col">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-gold uppercase">
                  {pick(recipe.serves, locale)}
                </p>
                <h3 className="mt-2 font-display text-xl leading-snug font-medium transition-colors group-hover:text-brand">
                  {pick(recipe.title, locale)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">
                  {pick(recipe.blurb, locale)}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {recipe.spices.slice(0, 3).map((slug) => (
                    <span
                      key={slug}
                      className="rounded-full border border-border px-2.5 py-1 text-[10px] font-medium tracking-wide text-fg-muted capitalize"
                    >
                      {slug.replace(/-/g, " ")}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </RevealGrid>
      </div>
    </section>
  );
}
