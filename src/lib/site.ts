/**
 * Single source of truth for the storefront's public contact details.
 *
 * Real values live in `.env` (see `.env.example`) so the same build can run on
 * staging without leaking a personal number. When a social URL is missing the
 * icon is simply not rendered — better an absent link than a dead one.
 */

const digits = (value: string | undefined) => (value ?? "").replace(/\D/g, "");

/** WhatsApp number in international format, digits only. */
export const WHATSAPP_NUMBER = digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);

export const HAS_WHATSAPP = WHATSAPP_NUMBER.length >= 10;

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "hello@irza.pk";

function displayPhone(): string {
  const configured = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();
  if (configured) return configured;
  if (!HAS_WHATSAPP) return "";
  const local = WHATSAPP_NUMBER.slice(5).replace(/^0+/, "");
  return `+${WHATSAPP_NUMBER.slice(0, 2)} ${WHATSAPP_NUMBER.slice(2, 5)} ${local}`;
}

/** Human-readable Pakistan number, e.g. "+92 300 1234567". */
export const CONTACT_PHONE = displayPhone();

export const CONTACT_PHONE_HREF = HAS_WHATSAPP ? `tel:+${WHATSAPP_NUMBER}` : "";

export const SOCIAL = {
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ?? "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL?.trim() ?? "",
} as const;

export const ADDRESS = {
  en: "Karachi, Sindh, Pakistan",
  ur: "کراچی، سندھ، پاکستان",
} as const;
