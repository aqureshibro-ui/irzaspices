"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { useCart, selectCount } from "@/store/cart";
import { useTheme } from "@/components/providers/theme";
import { useScrollLock } from "@/components/providers/page-transition";
import { Logo } from "@/components/ui/logo";
import { CartButton } from "@/components/cart/cart-button";
import { LanguageToggle } from "./language-toggle";
import { CONTACT_EMAIL } from "@/lib/site";
import {
  playTick,
  setSoundEnabled,
  useSoundPreference,
} from "@/lib/sound";

const NAV = [
  { key: "shop", href: "/shop" },
  { key: "why", href: "/why" },
  { key: "story", href: "/story" },
  { key: "recipes", href: "/recipes" },
  { key: "wholesale", href: "/wholesale" },
  { key: "contact", href: "/contact" },
] as const;

export function Header({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useCart((s) => s.items);
  const openCart = useCart((s) => s.open);
  const { theme, toggle } = useTheme();
  const reduced = useReducedMotion();
  const soundOn = useSoundPreference();
  const count = selectCount(items);

  useScrollLock(menuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    // rAF: initial sync must not be a synchronous setState in the effect body.
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Close the mobile menu on navigation.
  useEffect(() => {
    // Cross-component sync on route change — not derived from render state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement bar — a slow claim ticker, not three static columns */}
      <div
        className={cn(
          "overflow-hidden bg-brand text-brand-fg transition-[height,opacity] duration-500 ease-out-expo",
          scrolled ? "h-0 opacity-0" : "h-8 opacity-100"
        )}
      >
        <div className="marquee-strip h-8">
          <div
            className="marquee-strip__track h-8 items-center"
            style={{ "--marquee-dur": "46s" } as React.CSSProperties}
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex h-8 items-center ps-5"
              >
                {[
                  {
                    text: dict.trust.freeDeliverySub.replace(
                      "{amount}",
                      `Rs. ${process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? "3,000"}`
                    ),
                    sentence: true,
                  },
                  { text: dict.trust.cashOnDelivery, sentence: true },
                  {
                    text: `${dict.trust.pure} · ${dict.marquee.noPreservatives}`,
                    sentence: false,
                  },
                  { text: dict.brand.tagline, sentence: false },
                  { text: dict.marquee.handGrounded, sentence: false },
                ].map((item) => (
                  <span
                    key={item.text}
                    suppressHydrationWarning
                    className={cn(
                      "mono-label flex items-center gap-5 whitespace-nowrap pe-5 text-[12px] text-brand-fg/90",
                      item.sentence && "mono-label--sentence"
                    )}
                  >
                    <span className="text-gold-bright" aria-hidden suppressHydrationWarning>
                      ✦
                    </span>
                    {item.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          "relative border-b transition-[border-color,box-shadow,background-color] duration-500",
          scrolled
            ? "border-border bg-bg/85 shadow-[0_18px_40px_-32px_rgb(20_32_26_/_0.55)] backdrop-blur-xl supports-[backdrop-filter]:bg-bg/70"
            : "border-transparent bg-bg"
        )}
      >
        <span className="scroll-progress" aria-hidden />
        <div
          className={cn(
            "mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 transition-[height] duration-300 ease-out-expo sm:gap-4 sm:px-6",
            scrolled ? "h-[3.75rem]" : "h-16 sm:h-[4.5rem]"
          )}
        >
          {/* Left: menu button (mobile) + nav (desktop) */}
          <div className="flex min-w-0 items-center gap-1 justify-self-start">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? dict.nav.close : dict.nav.menu}
              className="-ms-1 flex h-10 w-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-2 xl:hidden"
            >
              <span className="relative block h-3 w-5" aria-hidden>
                <span
                  className={cn(
                    "absolute inset-x-0 top-0 h-px bg-current transition-all duration-300",
                    menuOpen && "top-1/2 rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-x-0 top-1/2 h-px bg-current transition-all duration-300",
                    menuOpen && "opacity-0"
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-px bg-current transition-all duration-300",
                    menuOpen && "bottom-auto top-1/2 -rotate-45"
                  )}
                />
              </span>
            </button>

            <nav
              aria-label={dict.nav.menu}
              className="hidden items-center gap-1 xl:flex 2xl:gap-1.5"
            >
              {NAV.map((item) => {
                const href = `/${locale}${item.href}`;
                const active = pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link
                    key={item.key}
                    href={href}
                    className={cn(
                      "group relative whitespace-nowrap px-2.5 py-2.5 font-riot-mono text-[10.5px] font-medium tracking-[0.13em] uppercase transition-colors duration-300 2xl:px-4 2xl:text-[11px] 2xl:tracking-[0.15em]",
                      active
                        ? "text-fg"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    {dict.nav[item.key]}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-2.5 -bottom-px h-[2px] origin-left bg-gold transition-transform duration-500 ease-out-expo 2xl:inset-x-4",
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: logo */}
          <Link
            href={`/${locale}`}
            aria-label={`${dict.brand.name} — ${dict.nav.home}`}
            className="group relative justify-self-center px-2 sm:px-4 xl:px-8"
          >
            <Logo className="h-9 w-auto transition-transform duration-500 ease-out-expo group-hover:-rotate-6 group-hover:scale-[1.04] sm:h-10" />
          </Link>

          {/* Right: actions */}
          <div className="flex items-center gap-0.5 justify-self-end sm:gap-1.5">
            {/* Search — jumps to the shop search field */}
            <Link
              href={`/${locale}/shop#shop-search`}
              aria-label={dict.shop.search}
              className="hidden h-10 w-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-2 sm:flex"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                className="h-[18px] w-[18px]"
                aria-hidden
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </Link>

            {/* Sound toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundEnabled(next);
                if (next) playTick();
              }}
              aria-label={dict.a11y.soundToggle}
              aria-pressed={soundOn}
              className="hidden h-10 w-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-2 sm:flex"
            >
              <SoundIcon on={soundOn} />
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggle}
              aria-label={dict.a11y.themeToggle}
              className="flex h-10 w-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-2"
            >
              <ThemeIcon dark={theme === "dark"} />
            </button>

            {/* Language switcher — hidden below md so the 360px bar never overflows;
                phones/tablets switch from the same control inside the mobile menu. */}
            <LanguageToggle className="hidden md:inline-flex" />

            <CartButton count={count} label={dict.nav.cart} onClick={openCart} />
          </div>
        </div>
      </div>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "fixed inset-x-0 bottom-0 z-40 bg-[#14201a] text-[#fbf6ea] transition-[top] duration-500 ease-out-expo xl:hidden",
              scrolled ? "top-[3.75rem]" : "top-[6.5rem]"
            )}
          >
            <nav
              aria-label={dict.nav.menu}
              className="flex h-full flex-col justify-between overflow-y-auto px-5 pb-8 pt-7 sm:px-8"
            >
              <div>
                <form role="search" action={`/${locale}/shop`} className="relative mb-7">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#fbf6ea]/65"
                    aria-hidden
                  >
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m16 16 4.5 4.5" />
                  </svg>
                  <input
                    type="search"
                    name="q"
                    placeholder={dict.shop.searchPlaceholder}
                    aria-label={dict.shop.searchPlaceholder}
                    className="h-11 w-full rounded-full border border-[#fbf6ea]/20 bg-[#fbf6ea]/5 ps-11 pe-24 text-sm text-[#fbf6ea] placeholder:text-[#fbf6ea]/65 focus:border-gold-bright focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute end-1.5 top-1/2 flex h-8 -translate-y-1/2 items-center rounded-full bg-[#f79100] px-4 text-xs font-semibold text-[#14201a]"
                  >
                    {dict.shop.search}
                  </button>
                </form>

                {/* Language switcher — localized micro-label (mono-label swaps to
                    Nastaliq under RTL) + touch-sized segmented control */}
                <div className="mb-6 flex items-center justify-between gap-4">
                  <span className="mono-label text-[#fbf6ea]/60">
                    {dict.nav.language}
                  </span>
                  <LanguageToggle onNavigate={() => setMenuOpen(false)} />
                </div>

                <p className="script-accent script-accent--bright mb-4 -rotate-1 text-2xl">The kitchen is open</p>
                <ul>
                  {[{ key: "home", href: "" } as const, ...NAV].map((item, i) => {
                    const href = `/${locale}${item.href}`;
                    return (
                      <li key={item.key} className="overflow-hidden border-b border-[#fbf6ea]/12">
                        <m.div
                          initial={reduced ? false : { y: "110%" }}
                          animate={{ y: 0 }}
                          transition={{
                            delay: 0.05 + i * 0.045,
                            duration: 0.55,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <Link
                            href={href}
                            className="heading-riot group flex items-baseline gap-4 py-4 text-[2.9rem] leading-[0.95] text-[#fbf6ea] transition-colors hover:text-gold-bright sm:text-[3.4rem]"
                          >
                            <span className="w-7 shrink-0 font-riot-mono text-[10px] tracking-[0.16em] text-gold-bright/85 tabular-nums">
                              0{i + 1}
                            </span>
                            <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5">
                              {dict.nav[item.key]}
                            </span>
                          </Link>
                        </m.div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <m.div
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-col gap-5 border-t border-[#fbf6ea]/12 pt-6"
              >
                <p className="max-w-sm text-sm leading-relaxed text-[#fbf6ea]/80">
                  {dict.brand.claim}
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-riot-mono text-[10px] tracking-[0.14em] text-[#fbf6ea]/80 uppercase">
                  <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-gold-bright">
                    {CONTACT_EMAIL}
                  </a>
                  <span>Karachi, PK</span>
                </div>
              </m.div>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      className="h-5 w-5"
      aria-hidden
    >
      {dark ? (
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
    </svg>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden
    >
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a9 9 0 0 1 0 12" />
        </>
      ) : (
        <path d="m16 9 5 6m0-6-5 6" />
      )}
    </svg>
  );
}
