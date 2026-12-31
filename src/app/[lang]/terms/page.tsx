import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/dictionaries";
import { LegalPage } from "@/components/legal/legal-page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title:
      locale === "ur" ? "خدمات کی شرائط — IRZA مصالحے" : "Terms of Service — IRZA Spices",
    description:
      locale === "ur"
        ? "IRZA ٹریڈنگ کمپنی، کراچی سے خریداری کے لیے لاگو شرائط۔"
        : "Terms governing purchases from IRZA (IRZA Trading Company, Karachi).",
    path: `/${locale}/terms`,
    locale,
  });
}

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="TERMS"
      title="Terms of Service"
      intro="These terms govern your purchases from IRZA Trading Company."
      updated="Last updated: January 2026"
      sections={[
        {
          heading: "Who we are",
          body: [
            "IRZA Trading Company, Karachi, Pakistan, operates this website and the IRZA brand of packaged spices ('Pure Homemade Spices').",
          ],
        },
        {
          heading: "Orders",
          body: [
            "An order is an offer to buy. We confirm orders by phone or WhatsApp; a confirmed order becomes a binding contract.",
            "All prices are in Pakistani Rupees (PKR) and include applicable taxes. Prices may change without notice, but a confirmed order keeps its price.",
            "We may decline an order if an item is out of stock, if we suspect fraud, or if the delivery address is outside our coverage — in which case you're not charged.",
          ],
        },
        {
          heading: "Payment",
          body: [
            "Payment is cash on delivery: you pay the courier when the order arrives. Nothing is paid in advance on this site.",
          ],
        },
        {
          heading: "Delivery",
          body: [
            "Delivery timelines are estimates, not guarantees. Risk passes to you when the order is delivered to your address or handed to you.",
            "See our Shipping Policy for rates and the free-shipping threshold.",
          ],
        },
        {
          heading: "Product quality & liability",
          body: [
            "Spices are food products; if you have allergies or medical conditions, check the ingredient information on each product page and consult your doctor.",
            "To the extent permitted by law, our liability for any claim about an order is limited to the amount you paid for that order. We don't exclude liability for fraud or anything else that can't legally be excluded.",
          ],
        },
        {
          heading: "Intellectual property",
          body: [
            "The IRZA name, logo, product photography and site content belong to IRZA Trading Company. You may not reproduce them commercially without written permission.",
          ],
        },
        {
          heading: "Governing law",
          body: [
            "These terms are governed by the laws of Pakistan, and disputes fall under the courts of Karachi, Sindh.",
          ],
        },
        {
          heading: "Changes",
          body: [
            "We may update these terms; the version date above shows the latest change. Continuing to order after a change means you accept it.",
          ],
        },
      ]}
    />
  );
}
