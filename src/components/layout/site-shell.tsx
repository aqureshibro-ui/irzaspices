import type { ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { ThemeProvider, themeInitScript } from "@/components/providers/theme";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { MotionProvider } from "@/components/providers/motion-provider";
import { PageTransition } from "@/components/providers/page-transition";
import { Header } from "./header";
import { Footer } from "./footer";
import { CartDrawerLazy } from "@/components/cart/cart-drawer-lazy";

import { VisitorTracker } from "@/components/analytics/visitor-tracker";
import { EmailCapturePrompt, GoogleEmailCapture } from "@/components/analytics/email-capture";

export function SiteShell({
  dict,
  locale,
  children,
}: {
  dict: Dictionary;
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <ThemeProvider>
      <script
        dangerouslySetInnerHTML={{ __html: themeInitScript }}
        // Applied before first paint to avoid a flash of the wrong theme.
      />
      <MotionProvider>
      <SmoothScroll>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-full focus:bg-brand focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-brand-fg"
        >
          {dict.nav.skipToContent}
        </a>
        <Header dict={dict} locale={locale} />
        <PageTransition>
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
        </PageTransition>
        <Footer dict={dict} locale={locale} />
        <CartDrawerLazy dict={dict} />
        <VisitorTracker />
        <GoogleEmailCapture />
        <EmailCapturePrompt locale={locale} />
      </SmoothScroll>
      </MotionProvider>
    </ThemeProvider>
  );
}
