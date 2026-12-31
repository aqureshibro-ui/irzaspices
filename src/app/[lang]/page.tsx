import { HeroRiot } from "@/components/home/hero-riot";
import { ProductRail } from "@/components/home/product-rail";
import { SocialProof } from "@/components/home/social-proof";
import { Testimonials } from "@/components/home/testimonials";
import { ProblemStatement } from "@/components/home/problem-statement";
import { FeatureBands } from "@/components/home/feature-bands";
import { ChapterStory } from "@/components/home/chapter-story";
import dynamic from "next/dynamic";

// Below-fold, framer-motion-heavy journey. SSR stays enabled so its headings
// and stage copy remain in the crawlable HTML; only the client island and its
// motion chunk are split out of the initial bundle.
const SpiceJourney = dynamic(
  () => import("@/components/spice-journey").then((mod) => mod.SpiceJourney),
  { loading: () => <div className="min-h-[60vh]" aria-hidden="true" /> }
);
import { BestSellers } from "@/components/home/best-sellers";
import { Bundles } from "@/components/home/bundles";
import { OrderDemoSection } from "@/components/home/order-demo-section";
import { FaqSection } from "@/components/home/faq-section";
import { Newsletter } from "@/components/home/newsletter";
import { FinalCta } from "@/components/home/final-cta";
import type { Metadata } from "next";
import { FAQS } from "@/lib/content/landing";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { buildMetadata, siteUrl, abs } from "@/lib/seo";
import { SOCIAL, CONTACT_EMAIL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: `${dict.brand.name} — ${dict.brand.tagline} from Karachi`,
    description: `${dict.brand.claim} Single-origin, small-batch.`,
    path: `/${locale}`,
    locale,
    image: "/photos/spices-flatlay.jpg",
  });
}

/** Homepage — hero, shelf, proof, the argument, then the ask. */
export default async function HomePage() {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);

  const base = siteUrl();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: dict.brand.name,
    url: base,
    logo: abs("/photos/spices-flatlay.jpg"),
    description: dict.brand.claim,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Karachi",
      addressRegion: "Sindh",
      addressCountry: "PK",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: CONTACT_EMAIL,
      availableLanguage: ["en", "ur"],
    },
    sameAs: [SOCIAL.instagram, SOCIAL.facebook].filter(Boolean),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dict.brand.name,
    url: base,
    inLanguage: ["en", "ur"],
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/en/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: locale === "ur" ? faq.q.ur : faq.q.en,
      acceptedAnswer: {
        "@type": "Answer",
        text: locale === "ur" ? faq.a.ur : faq.a.en,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <HeroRiot locale={locale} />
      <ProductRail locale={locale} />
      <SocialProof locale={locale} />
      <Testimonials locale={locale} />
      <ProblemStatement locale={locale} />
      <FeatureBands locale={locale} />
      <ChapterStory locale={locale} />
      
      <SpiceJourney brandName={dict.brand.name} url="https://irzaspices.vercel.app" logoSrc="/products/irza-collection.png" />
      {/* Product shelf sits between the process story and the box offers. */}
      <BestSellers dict={dict} locale={locale} />
      <Bundles locale={locale} />
      <OrderDemoSection locale={locale} />
      <FaqSection locale={locale} />
      <Newsletter dict={dict} locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}
