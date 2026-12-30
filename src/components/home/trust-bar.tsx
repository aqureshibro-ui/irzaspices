import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

const THRESHOLD = Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 3000);

const ICONS = {
  pure: (
    <path d="M12 3 5 6v5c0 4.4 2.9 8.4 7 9.5 4.1-1.1 7-5.1 7-9.5V6l-7-3Zm-1 5.5 1.4 2.8 3 .4-2.2 2.1.6 3-2.8-1.5-2.8 1.5.6-3-2.2-2.1 3-.4L11 8.5Z" />
  ),
  smallBatch: (
    <path d="M12 2a5 5 0 0 1 5 5c0 2-1 3.2-2 4.2-.7.7-1 1.3-1 2.3V15h-4v-1.5c0-1-.3-1.6-1-2.3C8 10.2 7 9 7 7a5 5 0 0 1 5-5Zm-2 15h4v2h-4v-2Zm0 4h4v1.5h-4V21Z" />
  ),
  freeDelivery: (
    <path d="M3 6h11v9H3V6Zm11 3h3.5l2.5 3v3H14V9ZM6.5 19a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5Zm10 0a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5Z" />
  ),
  cod: (
    <path d="M3 7h18v10H3V7Zm2 2v2h2V9H5Zm4 0v2h2V9H9Zm4 0v2h2V9h-2Zm4 0v2h2V9h-2ZM5 13v2h4v-2H5Zm6 0v2h8v-2h-8Z" />
  ),
} as const;

/** Four-up trust bar under the hero. */
export function TrustBar({ dict }: { dict: Dictionary }) {
  const items = [
    { icon: ICONS.pure, title: dict.trust.pure, sub: dict.trust.pureSub },
    { icon: ICONS.smallBatch, title: dict.trust.smallBatch, sub: dict.trust.smallBatchSub },
    {
      icon: ICONS.freeDelivery,
      title: dict.trust.freeDelivery,
      sub: dict.trust.freeDeliverySub.replace("{amount}", formatPrice(THRESHOLD)),
    },
    { icon: ICONS.cod, title: dict.trust.cashOnDelivery, sub: dict.trust.cashOnDeliverySub },
  ];

  return (
    <section className="border-b border-border bg-bg">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-px bg-border px-0 sm:grid-cols-4">
        {items.map((item, i) => (
          <Reveal
            key={item.title}
            delay={i * 0.07}
            className="flex flex-col items-center gap-2 bg-bg px-4 py-7 text-center sm:py-9"
          >
            <span className="text-gold" aria-hidden>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                {item.icon}
              </svg>
            </span>
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="text-xs text-fg-muted">{item.sub}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
