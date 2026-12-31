import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/dictionaries";
import { LegalPage } from "@/components/legal/legal-page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title:
      locale === "ur" ? "رازداری کی پالیسی — IRZA مصالحے" : "Privacy Policy — IRZA Spices",
    description:
      locale === "ur"
        ? "IRZA ٹریڈنگ کمپنی آپ کے ذاتی ڈیٹا کو کیسے جمع، استعمال اور محفوظ رکھتی ہے۔"
        : "How IRZA Trading Company collects, uses and protects your personal data.",
    path: `/${locale}/privacy`,
    locale,
  });
}

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="PRIVACY"
      title="Privacy Policy"
      intro="Your details are used to deliver your order — nothing more."
      updated="Last updated: November 2026"
      sections={[
        {
          heading: "What we collect",
          body: [
            "When you place an order we collect your name, phone number, delivery address, city/province, and optional email and order notes. We also record the items you ordered and their prices.",
            "As you browse, we record first-party interaction data against a random session id stored in your browser: pages viewed, products viewed, cart and checkout activity, approximate device type, referring page and the time of each visit.",
            "If you choose to identify yourself through Google One Tap or our email prompt, we receive your email address and, with Google, a verified Google account identifier and display name. We never receive your Google password.",
            "If you subscribe to our newsletter, we collect your email address.",
            "We do not collect credit or debit card numbers — payments are cash on delivery.",
          ],
        },
        {
          heading: "How we use it",
          body: [
            "To process, confirm and deliver your order; to contact you about that order; and to handle returns, refunds and warranty claims.",
            "To understand which products and pages interest visitors and where people leave before ordering, so we can improve the storefront and our offers.",
            "To send a newsletter or occasional offer only if you opted in. Every email has a one-click unsubscribe.",
            "To keep basic business records as required by Pakistani law.",
          ],
        },
        {
          heading: "Who we share it with",
          body: [
            "Only with the courier delivering your order (name, phone, address) and, where required, with our accounting systems.",
            "Google Sign-In is used only to verify your email when you choose it; the verification request goes directly to Google. We never sell, rent or trade your personal data.",
          ],
        },
        {
          heading: "Cookies & storage",
          body: [
            "We use essential browser storage to keep your cart, theme preference and a random analytics session id on your device. These are first-party and are not used for advertising.",
            "We do not run third-party advertising networks or cross-site tracking cookies. Google One Tap loads only when configured, and only after you interact with it; declining it leaves you anonymous.",
            "You can clear this storage at any time in your browser settings, or email us to erase a session and any captured email.",
          ],
        },
        {
          heading: "Data retention & your rights",
          body: [
            "Order records are kept for as long as required for tax and warranty purposes. Visitor analytics are kept for up to 24 months unless you ask us to delete them sooner. Newsletter data is kept until you unsubscribe.",
            "You can ask us to access, correct or delete your personal data at any time by emailing hello@irza.pk. We respond within 7 days.",
          ],
        },
        {
          heading: "Security",
          body: [
            "The site is served over HTTPS. Admin access is protected by hashed credentials and expiring sessions. Only IRZA staff can access order and visitor data.",
          ],
        },
      ]}
    />
  );
}
