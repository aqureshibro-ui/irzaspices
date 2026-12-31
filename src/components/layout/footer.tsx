import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { Logo } from "@/components/ui/logo";
import { SocialLinks } from "./social-links";
import { ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/lib/site";

const EXPLORE = [
  { key: "shop", href: "/shop" },
  { key: "why", href: "/why" },
  { key: "story", href: "/story" },
  { key: "recipes", href: "/recipes" },
  { key: "wholesale", href: "/wholesale" },
  { key: "masala", href: "/masala", label: { en: "Blend Lab", ur: "امتزاج لیب" } },
] as const satisfies ReadonlyArray<{
  key: string;
  href: string;
  label?: Record<Locale, string>;
}>;

const HELP = [
  { key: "contact", href: "/contact" },
  { key: "faqs", href: "/contact#faqs" },
  { key: "shipping", href: "/shipping" },
  { key: "returns", href: "/returns" },
] as const satisfies ReadonlyArray<{ key: string; href: string }>;

// Fixed at build time — prerender-safe (no `new Date()` in server components).
const YEAR = 2026;

export function Footer({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const year = YEAR;

  return (
    <footer className="relative overflow-hidden border-t border-footer-fg/12 bg-footer-bg text-footer-fg">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 pb-8 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Logo className="h-10 w-auto brightness-0 invert" />
            <p className="mt-4 max-w-xs font-riot-mono text-[10.5px] leading-[1.9] tracking-[0.02em] text-footer-fg/65">
              {dict.footer.claim}
            </p>
            <SocialLinks />
          </div>

          {/* Explore */}
          <nav aria-label={dict.footer.explore}>
            <h3 className="mb-5 font-riot-mono text-[9px] font-medium tracking-[0.22em] text-gold-bright uppercase">
              {dict.footer.explore}
            </h3>
            <ul className="space-y-3">
              {EXPLORE.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.href}`}
                    className="link-sweep text-[13px] text-footer-fg/70 transition-colors hover:text-footer-fg"
                  >
                    {"label" in item ? item.label[locale] : dict.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label={dict.footer.help}>
            <h3 className="mb-5 font-riot-mono text-[9px] font-medium tracking-[0.22em] text-gold-bright uppercase">
              {dict.footer.help}
            </h3>
            <ul className="space-y-3">
              {HELP.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.href}`}
                    className="link-sweep text-[13px] text-footer-fg/70 transition-colors hover:text-footer-fg"
                  >
                    {item.key === "contact"
                      ? dict.nav.contact
                      : dict.footer[item.key as "faqs" | "shipping" | "returns"]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="mb-5 font-riot-mono text-[9px] font-medium tracking-[0.22em] text-gold-bright uppercase">
              {dict.footer.contactUs}
            </h3>
            <ul className="space-y-3 text-[13px] text-footer-fg/70">
              <li>{ADDRESS[locale]}</li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="link-sweep transition-colors hover:text-footer-fg"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
              {CONTACT_PHONE_HREF ? (
                <li dir="ltr">
                  <a
                    href={CONTACT_PHONE_HREF}
                    className="link-sweep transition-colors hover:text-footer-fg"
                  >
                    {CONTACT_PHONE}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* Oversized wordmark */}
        <div
          aria-hidden
          className="pointer-events-none mt-14 select-none overflow-hidden"
        >
          <span className="wordmark-sweep block translate-y-[8%] text-center font-riot-display text-[23vw] leading-[0.72] tracking-[0.01em] uppercase">
            IRZA
          </span>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-footer-fg/15 pt-6 pb-20 text-[10px] text-footer-fg/70 sm:flex-row sm:pb-0">
          <p className="w-full text-center font-riot-mono leading-relaxed tracking-[0.08em] uppercase sm:w-auto sm:text-start">
            © {year} IRZA Trading Company. {dict.footer.rights}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <p className="font-riot-mono leading-relaxed tracking-[0.08em] uppercase">{dict.footer.madeIn}</p>
            <a
              href="#main"
              className="group inline-flex items-center gap-2 font-riot-mono tracking-[0.14em] uppercase transition-colors hover:text-gold-bright"
            >
              Top
              <span
                aria-hidden
                className="transition-transform duration-500 group-hover:-translate-y-0.5"
              >
                ↑
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
