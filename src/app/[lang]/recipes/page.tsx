import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { SectionHeading, ArrowLink } from "@/components/ui/section-heading";
import { Reveal, RevealGrid } from "@/components/motion/reveal";
import { RECIPES } from "@/lib/content/recipes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: `${dict.nav.recipes} — IRZA Spices`,
    description: dict.sections.recipesSub,
    path: `/${locale}/recipes`,
    locale,
  });
}

export default async function RecipesPage() {
  const dict = await getDictionary();
  const locale = await getLocale();
  const t = (en: string, ur: string) => (locale === "ur" ? ur : en);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <Reveal>
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
            {dict.nav.recipes}
          </p>
          <h1 className="heading-riot heading-page">
            {t("Recipes from our kitchen", "ہمارے باورچی خانے کی ترکیبات")}
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-fg-muted">
            {t(
              "Simple dishes where the spice does the work. Each one maps to what we grind.",
              "سادہ پکوان جہاں مصالحہ کام کرتا ہے۔ ہر ایک ہماری پسائی ہوئی چیزوں سے منسلک ہے۔"
            )}
          </p>
        </Reveal>
      </div>

      <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-28">
        {RECIPES.map((recipe, idx) => (
          <section
            key={recipe.slug}
            className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14"
          >
            {/* Text */}
            <Reveal className={idx % 2 === 1 ? "lg:order-2" : undefined}>
              <div className="flex items-center gap-3 text-xs font-semibold tracking-wide text-gold uppercase">
                <span>{t(recipe.time.en, recipe.time.ur)}</span>
                <span className="h-1 w-1 rounded-full bg-border" aria-hidden />
                <span className="text-fg-muted">{t(recipe.serves.en, recipe.serves.ur)}</span>
              </div>
              <h2 className="mt-3 heading-riot text-[clamp(2rem,3.6vw,2.75rem)]">
                {t(recipe.title.en, recipe.title.ur)}
              </h2>
              <p className="mt-3 max-w-lg leading-relaxed text-fg-muted">
                {t(recipe.blurb.en, recipe.blurb.ur)}
              </p>

              {/* Spice chips */}
              <div className="mt-5 flex flex-wrap gap-2">
                {recipe.spices.map((slug) => (
                  <Link
                    key={slug}
                    href={`/${locale}/shop/${slug}`}
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:border-brand hover:text-brand"
                  >
                    {slug.replace(/-/g, " ")}
                  </Link>
                ))}
              </div>

              {/* Steps */}
              <ol className="mt-7 space-y-4">
                {recipe.steps[locale === "ur" ? "ur" : "en"].map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                      {i + 1}
                    </span>
                    <p className="pt-1 text-sm leading-relaxed text-fg-muted">{step}</p>
                  </li>
                ))}
              </ol>

              <div className="mt-7">
                <ArrowLink href={`/${locale}/shop`}>
                  {t("Shop these spices", "یہ مصالحے خریدیں")}
                </ArrowLink>
              </div>
            </Reveal>

            {/* Visual: spice collage */}
            <RevealGrid
              className={`grid grid-cols-2 gap-3 sm:gap-4 ${idx % 2 === 1 ? "lg:order-1" : ""}`}
              stagger={0.08}
            >
              {recipe.spices.slice(0, 2).map((slug) => (
                <Link
                  key={slug}
                  href={`/${locale}/shop/${slug}`}
                  className="group relative block aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10 sm:rounded-3xl"
                >
                  <Image
                    src={`/products/${slug}-studio.jpg`}
                    alt={slug.replace(/-/g, " ")}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="grain pointer-events-none absolute inset-0" aria-hidden />
                </Link>
              ))}
            </RevealGrid>
          </section>
        ))}
      </div>

      <Reveal className="mt-20 rounded-3xl bg-brand px-6 py-12 text-center text-brand-fg sm:mt-28">
        <SectionHeading
          eyebrow="MORE SOON"
          title={t("New recipes every season", "ہر موسم میں نئی ترکیبات")}
          sub={t(
            "Follow along — we cook with the same eight spices we sell.",
            "ہمارے ساتھ رہیں — ہم وہی آٹھ مصالحے پکاتے ہے جو بیچتے ہے۔"
          )}
          className="items-center text-center"
        />
      </Reveal>
    </div>
  );
}
