import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/lib/i18n/dictionaries";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    title: dict.checkout.title,
    description: dict.checkout.sub,
    path: `/${locale}/checkout`,
    locale,
    noIndex: true,
  });
}

export default async function CheckoutPage() {
  const dict = await getDictionary();
  const locale = await getLocale();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-gold-ink uppercase">
          {dict.checkout.payment}
        </p>
        <h1 className="heading-riot text-[clamp(2.4rem,5vw,3.6rem)] leading-[0.92]">
          {dict.checkout.title}
        </h1>
        <p className="mt-3 text-fg-muted">{dict.checkout.sub}</p>
      </div>

      <CheckoutForm
        locale={locale}
        dict={{
          contact: dict.checkout.contact,
          fullName: dict.checkout.fullName,
          phone: dict.checkout.phone,
          email: dict.checkout.email,
          shipping: dict.checkout.shipping,
          address: dict.checkout.address,
          city: dict.checkout.city,
          province: dict.checkout.province,
          postalCode: dict.checkout.postalCode,
          notes: dict.checkout.notes,
          notesPlaceholder: dict.checkout.notesPlaceholder,
          payment: dict.checkout.payment,
          cod: dict.checkout.cod,
          codSub: dict.checkout.codSub,
          orderSummary: dict.checkout.orderSummary,
          placeOrder: dict.checkout.placeOrder,
          placing: dict.checkout.placing,
          guarantee: dict.checkout.guarantee,
          selectProvince: dict.checkout.selectProvince,
          required: dict.checkout.required,
          invalidPhone: dict.checkout.invalidPhone,
          cartTitle: dict.cart.title,
          empty: dict.cart.empty,
          emptyCta: dict.cart.emptyCta,
          subtotal: dict.cart.subtotal,
          shippingLabel: dict.cart.shipping,
          free: dict.cart.free,
          total: dict.cart.total,
          freeShippingLeft: dict.cart.freeShippingLeft,
          freeShippingUnlocked: dict.cart.freeShippingUnlocked,
          continueShopping: dict.cart.continueShopping,
          remove: dict.cart.remove,
          a11y: dict.a11y,
        }}
      />
    </div>
  );
}
