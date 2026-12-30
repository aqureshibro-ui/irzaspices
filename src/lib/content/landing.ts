import type { Locale } from "@/lib/i18n/dictionaries";
import { PROOF, reviewCount } from "@/lib/content/proof";

/** A string that exists in both supported locales. */
export type Bilingual = { en: string; ur: string };

/** Pick the string for the active locale. */
export function pick(value: Bilingual, locale: Locale): string {
  return locale === "ur" ? value.ur : value.en;
}

/** Hero social-proof snippet (framework section 1). */
export const HERO_PROOF = {
  rating: {
    en: `${PROOF.rating}/5 from ${reviewCount()} reviews`,
    ur: `${reviewCount()} جائزوں میں ${PROOF.rating}/5`,
  },
  kitchens: {
    en: `${PROOF.kitchens.toLocaleString("en-US")}+ home kitchens`,
    ur: `${PROOF.kitchens.toLocaleString("en-US")}+ گھریلو کچن`,
  },
} satisfies Record<string, Bilingual>;

/** Section 2 — headline metrics shown under the hero. */
export const METRICS: Array<{
  value: number;
  decimals?: number;
  suffix?: string;
  label: Bilingual;
}> = [
  {
    value: PROOF.kitchens,
    suffix: "+",
    label: { en: "home kitchens", ur: "گھریلو کچن" },
  },
  {
    value: PROOF.rating,
    decimals: 1,
    suffix: "/5",
    label: { en: "average rating", ur: "اوسط ریٹنگ" },
  },
  {
    value: PROOF.cities,
    label: { en: "cities served", ur: "شہر" },
  },
  {
    value: 0,
    suffix: "%",
    label: { en: "fillers, ever", ur: "ملاوٹ، کبھی نہیں" },
  },
];

/** Section 3 — problem statement. */
export const PROBLEM = {
  eyebrow: { en: "The problem", ur: "مسئلہ" },
  title: {
    en: "Most masala on the shelf isn't really masala.",
    ur: "شیلف پر رکھا زیادہ تر مصالحہ اصل میں مصالحہ نہیں ہوتا۔",
  },
  sub: {
    en: "It is starch, husk, dye and a little chilli powder, ground months ago and priced by weight.",
    ur: "وہ نشاستہ، بھوسی، رنگ اور تھوڑی سی مرچ پاؤڈر ہے، مہینوں پہلے پیسا گیا اور وزن کے حساب سے بیچا جاتا ہے۔",
  },
  closing: {
    en: "You pay twice. Once at the counter, and again for the dish you end up throwing away.",
    ur: "آپ دو بار دیتے ہیں۔ ایک بار دکان پر، اور ایک بار اُس سالن پر جو پھینکنا پڑتا ہے۔",
  },
  items: [
    {
      icon: "flask" as const,
      title: { en: "Starch, husk and dye", ur: "نشاستہ، بھوسی اور رنگ" },
      body: {
        en: "Cheap masala is mostly weight. You pay for grams your food never tastes.",
        ur: "سستا مصالحہ زیادہ تر وزن ہوتا ہے۔ آپ ایسے گراموں کے پیسے دیتے ہیں جن کا ذائقہ کھانے میں کبھی نہیں آتا۔",
      },
      cost: {
        en: "Half the packet is filler.",
        ur: "آدھا پیکٹ ملاوٹ ہے۔",
      },
    },
    {
      icon: "clock" as const,
      title: {
        en: "Aroma that died in the warehouse",
        ur: "خوشبو جو گودام میں ہی مر گئی",
      },
      body: {
        en: "Months on a shelf, and the oils that carry flavour are gone before the seal is broken.",
        ur: "مہینوں شیلف پر پڑے رہنے سے وہ تیل ختم ہو جاتے ہیں جو خوشبو لے کر چلتے ہیں۔",
      },
      cost: {
        en: "You use twice as much and still taste half as much.",
        ur: "آپ دگنا استعمال کرتے ہیں اور پھر بھی آدھا ذائقہ ملتا ہے۔",
      },
    },
    {
      icon: "layers" as const,
      title: { en: "One blend, every dish", ur: "ایک مصالحہ، ہر سالن" },
      body: {
        en: "Generic mixes flatten biryani, karahi and daal into the same tired taste.",
        ur: "ایک ہی ملے جلے مصالحے بریانی، کڑاہی اور دال کو ایک ہی بے ذائقہ لذت میں بدل دیتے ہیں۔",
      },
      cost: {
        en: "Cooking starts to feel like reheating.",
        ur: "کھانا پکانا صرف گرم کرنا لگنے لگتا ہے۔",
      },
    },
  ],
} as const;

/** Section 6 — objections handled before the final ask. */
export const FAQS: Array<{ q: Bilingual; a: Bilingual }> = [
  {
    q: {
      en: "How is IRZA different from supermarket masala?",
      ur: "IRZA سپر مارکیٹ والے مصالحے سے مختلف کیسے ہے؟",
    },
    a: {
      en: "There is nothing in the pouch except spice. No starch, no husk, no dye, no preservatives. It is ground in small batches and sealed within days, so the smell when you open it is the spice itself, not a flavouring.",
      ur: "پیکٹ میں مصالحے کے سوا کچھ نہیں۔ نہ نشاستہ، نہ بھوسی، نہ رنگ، نہ محفوظ کننے والے مرکبات۔ چھوٹے بیچوں میں پیسا جاتا ہے اور چند دنوں میں بند کر دیا جاتا ہے، سو جو خوشبو آپ کھولتے ہی محسوس کرتے ہیں وہ اصلی مصالحہ ہے، کوئی مصنوعی ذائقہ نہیں۔",
    },
  },
  {
    q: {
      en: "Why does it cost more per gram?",
      ur: "فی گرام قیمت زیادہ کیوں ہے؟",
    },
    a: {
      en: "Because you are paying for spice, not weight. A smaller pinch flavours more, so a pouch lasts longer than it looks. Delivery is free over Rs. 3,000 and cash on delivery is available everywhere we ship.",
      ur: "کیونکہ آپ مصالحے کے پیسے دیتے ہیں، وزن کے نہیں۔ تھوڑی سی چٹکی زیادہ ذائقہ دیتی ہے، اس لیے پیکٹ دیکھنے سے زیادہ چلتا ہے۔ 3,000 روپے سے اوپر ڈلیوری مفت ہے اور جہاں بھی ہم بھیجتے ہیں وہاں ادائیگی موقع پر ممکن ہے۔",
    },
  },
  {
    q: {
      en: "Do you deliver outside Karachi?",
      ur: "کیا آپ کراچی سے باہر بھی ڈلیور کرتے ہیں؟",
    },
    a: {
      en: "Yes, every city in Pakistan. Orders leave Karachi within 1–2 working days and usually arrive in 2–4 days. Tracking is sent on WhatsApp.",
      ur: "جی ہاں، پاکستان کے ہر شہر میں۔ آرڈر کراچی سے 1–2 کاروباری دنوں میں روانہ ہوتا ہے اور عام طور پر 2–4 دن میں پہنچ جاتا ہے۔ ٹریکنگ واٹس ایپ پر بھیجی جاتی ہے۔",
    },
  },
  {
    q: {
      en: "Can I pay cash when it arrives?",
      ur: "کیا پہنچنے پر نقد ادائیگی کر سکتا ہوں؟",
    },
    a: {
      en: "Yes. Cash on delivery is available nationwide. Pay the rider when your pouches reach your door. No card and no advance payment.",
      ur: "جی ہاں۔ ادائیگی موقع پر پورے ملک میں دستیاب ہے۔ جب پیکٹ آپ کے دروازے پر پہنچیں تو رائڈر کو ادائیگی کریں۔ نہ کارڈ، نہ پیشگی، نہ ایڈوانس۔",
    },
  },
  {
    q: {
      en: "How fresh is it when it reaches me?",
      ur: "جب یہ مجھ تک پہنچتا ہے تو کتنا تازہ ہوتا ہے؟",
    },
    a: {
      en: "Batches are ground weekly and dispatched within days. Every pouch is resealable and stays at its best for 6–9 months, though most customers finish it far sooner.",
      ur: "بیچ ہر ہفتے پیسے جاتے ہیں اور چند دنوں میں روانہ کر دیے جاتے ہیں۔ ہر پیکٹ دوبارہ بند ہو سکتا ہے اور 6 سے 9 ماہ تک بہترین رہتا ہے، البتہ زیادہ تر گاہک اسے اس سے کہیں پہلے ختم کر دیتے ہیں۔",
    },
  },
  {
    q: {
      en: "What if I don't like it?",
      ur: "اگر مجھے پسند نہ آئے تو؟",
    },
    a: {
      en: "Unopened pouches can be returned within 7 days. If you have opened it and the aroma disappoints you, message us and we will replace it or refund it.",
      ur: "بند پیکٹ 7 دنوں میں واپس کیے جا سکتے ہیں۔ اگر آپ نے کھول لیا ہے اور خوشبو پسند نہیں آئی تو ہمیں پیغام بھیجیں، ہم اسے بدل دیں گے یا رقم واپس کریں گے۔ ہم ایک پیکٹ کھونا گوارا کریں گے، ایک گھر کا اعتماد نہیں۔",
    },
  },
];

/** Section 7 — final call to action. */
export const FINAL_CTA = {
  eyebrow: { en: "Last thing", ur: "آخری بات" },
  title: {
    en: "Your next pot deserves real spice.",
    ur: "آپ کی اگلی دیگچی اصلی مصالحے کی حقدار ہے۔",
  },
  sub: {
    en: "Ground this week and at your door in two to four days. Pay cash when it arrives.",
    ur: "اسی ہفتے پیسا، دو سے چار دن میں آپ کے دروازے پر۔ پہنچنے پر نقد ادائیگی کریں۔",
  },
  primary: { en: "Shop the collection", ur: "مجموعہ دیکھیں" },
  secondary: { en: "Ask us a question", ur: "ہم سے سوال پوچھیں" },
  note: {
    en: "Free delivery over Rs. 3,000 · Cash on delivery · 7-day freshness promise",
    ur: "3,000 روپے سے اوپر مفت ڈلیوری · ادائیگی موقع پر · 7 دن کی تازگی ضمانت",
  },
} as const;
