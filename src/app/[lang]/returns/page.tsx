import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/dictionaries";
import { LegalPage } from "@/components/legal/legal-page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title:
      locale === "ur" ? "واپسی اور رقم کی واپسی — IRZA مصالحے" : "Returns & Refunds — IRZA Spices",
    description:
      locale === "ur"
        ? "IRZA مصالحے کی 7 دن کی تازگی ضمانت، واپسی اور رقم واپس کرنے کے قواعد۔"
        : "7-day freshness guarantee, returns and refund rules for IRZA spices.",
    path: `/${locale}/returns`,
    locale,
  });
}

export default function ReturnsPage() {
  return (
    <LegalPage
      eyebrow="RETURNS"
      title="Returns & Refunds"
      intro="We stand behind every pouch with a 7-day freshness guarantee."
      updated="Last updated: January 2026"
      sections={[
        {
          heading: "7-day freshness guarantee",
          body: [
            "If a pouch doesn't smell or taste right when you open it, tell us within 7 days of delivery. Send your order code and a short note about what's off — we'll replace the pouch or refund you, your choice.",
            "You don't need to return opened pouches for a quality claim; a photo of the open pouch is enough.",
          ],
        },
        {
          heading: "Unopened returns",
          body: [
            "Changed your mind? Unopened, undamaged pouches can be returned within 7 days of delivery. Message us on WhatsApp with your order code and we'll arrange a pickup or return address.",
            "Return shipping is on us when the return is our fault (wrong item, damaged, defective seal). Otherwise a Rs. 150 return fee is deducted from the refund.",
          ],
        },
        {
          heading: "Refunds",
          body: [
            "Approved refunds are issued to the original payment method — for cash-on-delivery orders, we process a bank transfer or adjust the amount against your next order, whichever you prefer.",
            "Refunds are processed within 3–5 working days of approval.",
          ],
        },
        {
          heading: "What we can't take back",
          body: [
            "Pouches opened and partially used (unless claimed under the freshness guarantee), orders older than 7 days, and items damaged after delivery due to storage (for example left in direct sun or humidity).",
          ],
        },
        {
          heading: "How to start a return",
          body: [
            "Reach us through the Contact page with your order code (IRZA-XXXX) and a photo if relevant. One of us — not a bot — will reply and sort it out.",
          ],
        },
      ]}
    />
  );
}
