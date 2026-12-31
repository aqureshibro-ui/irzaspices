import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/dictionaries";
import { LegalPage } from "@/components/legal/legal-page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title:
      locale === "ur" ? "ڈلیوری پالیسی — IRZA مصالحے" : "Shipping Policy — IRZA Spices",
    description:
      locale === "ur"
        ? "پاکستان بھر میں IRZA آرڈرز کی ڈلیوری کا وقت، کرایہ اور مفت ڈلیوری کی حد۔"
        : "Delivery times, rates and free-shipping threshold for IRZA spice orders across Pakistan.",
    path: `/${locale}/shipping`,
    locale,
  });
}

export default function ShippingPage() {
  return (
    <LegalPage
      eyebrow="SHIPPING"
      title="Shipping Policy"
      intro="Cash-on-delivery orders are dispatched from our Karachi studio within 1–2 working days."
      updated="Last updated: January 2026"
      sections={[
        {
          heading: "Delivery areas",
          body: [
            "We deliver to all major cities and towns across Pakistan, including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Hyderabad and Gilgit-Baltistan.",
            "Remote or far-flung areas may take a few extra days. If your city isn't covered by our courier, we'll call you before dispatch.",
          ],
        },
        {
          heading: "Rates",
          body: [
            "Orders of Rs. 3,000 or more ship free. Orders below Rs. 3,000 carry a flat Rs. 250 delivery fee.",
            "The delivery fee is shown in your cart and again at checkout before you confirm the order — there are no surprises at the door.",
          ],
        },
        {
          heading: "Timelines",
          body: [
            "Dispatch: within 1–2 working days of order confirmation (Monday–Saturday, excluding public holidays).",
            "Transit: typically 2–4 working days for most cities; 3–7 days for remote locations.",
            "You'll receive a call from our team to confirm the order before it ships, and your order code (for example IRZA-1042) can be used to follow up on WhatsApp.",
          ],
        },
        {
          heading: "Inspecting your delivery",
          body: [
            "Please check the pouches in front of the rider. Report any visible damage, leaks or incorrect items immediately — we'll replace them at no cost.",
          ],
        },
        {
          heading: "Delays",
          body: [
            "Weather, strikes and courier backlog can occasionally slow things down. If your order is more than 7 days late, contact us and we'll chase the shipment or refund you in full.",
          ],
        },
      ]}
    />
  );
}
