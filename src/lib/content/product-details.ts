import type { Locale } from "@/lib/i18n/dictionaries";
import type { Bilingual } from "@/lib/content/landing";

/**
 * Plain-facts panel for the PDP. Food shoppers want the actual ingredient
 * list, allergen position and storage advice before they buy — not another
 * marketing line. Keyed by product slug; unknown slugs simply render nothing.
 */
export const PRODUCT_FACTS: Record<
  string,
  { ingredients: Bilingual; usage: Bilingual }
> = {
  "black-pepper": {
    ingredients: {
      en: "100% black peppercorns (Piper nigrum). Nothing else.",
      ur: "100% کالی مرچ کے دانے (Piper nigrum)۔ اس کے سوا کچھ نہیں۔",
    },
    usage: {
      en: "Crack over eggs, grilled meat, soups or fruit. Add at the end so the oils stay in the dish.",
      ur: "انڈے، گرل گوشت، شوربے یا پھل پر چٹکی بھریں۔ آخر میں ڈالیں تاکہ خوشبو کھانے میں رہے۔",
    },
  },
  "garam-masala": {
    ingredients: {
      en: "Coriander, cumin, black pepper, cinnamon, green cardamom, black cardamom, cloves, nutmeg, bay leaf.",
      ur: "دھنیا، زیرہ، کالی مرچ، دار چینی، سبز الائچی، بڑی الائچی، لونگ، جائفل، تیز پتہ۔",
    },
    usage: {
      en: "One teaspoon per kilo of curry at the end of cooking. Also good in rice, korma and daal.",
      ur: "ایک کلو سالن میں ایک چمچ، پکانے کے آخر میں۔ چاول، قورمہ اور دال میں بھی اچھا لگتا ہے۔",
    },
  },
  "turmeric-powder": {
    ingredients: {
      en: "100% turmeric root (Curcuma longa), sun-dried and stone-ground.",
      ur: "100% ہلدی کی جڑ (Curcuma longa)، دھوپ میں خشک اور پتھر پر پیسی ہوئی۔",
    },
    usage: {
      en: "A quarter teaspoon per serving in daal, sabzi or milk. Colour deepens as it cooks.",
      ur: "دال، سبزی یا دودھ میں فی سرونگ چوتھائی چمچ۔ پکاتے وقت رنگ گہرا ہوتا ہے۔",
    },
  },
  "red-chilli-powder": {
    ingredients: {
      en: "100% dried red chillies (Capsicum annuum), stem removed, no colour added.",
      ur: "100% سکھائی لال مرچیں (Capsicum annuum)، ڈنڈی نکالی ہوئی، کوئی رنگ نہیں ملا۔",
    },
    usage: {
      en: "Start with half a teaspoon per portion; this is a high-heat chilli. Bloom in oil for a deeper red.",
      ur: "فی حصہ آدھا چمچ سے شروع کریں؛ یہ تیز مرچ ہے۔ تیل میں بھوننے سے رنگ گہرا لال ہوتا ہے۔",
    },
  },
  "coriander-powder": {
    ingredients: {
      en: "100% coriander seed (Coriandrum sativum), dry-roasted before grinding.",
      ur: "100% دھنیا بیج (Coriandrum sativum)، پیسنے سے پہلے ہلکی آنچ پر بھونا گیا۔",
    },
    usage: {
      en: "The base note in almost every curry. Use two teaspoons per kilo and toast again if you want it brighter.",
      ur: "تقریباً ہر سالن کی بنیاد۔ ایک کلو میں دو چمچ، زیادہ چمک کے لیے دوبارہ ہلکا بھونیں۔",
    },
  },
  "cumin-powder": {
    ingredients: {
      en: "100% cumin seed (Cuminum cyminum). No anti-caking agents.",
      ur: "100% زیرہ (Cuminum cyminum)۔ کوئی نمی روکنے والا مواد نہیں۔",
    },
    usage: {
      en: "Temper in hot oil at the start of cooking, or stir into yoghurt for raita.",
      ur: "پکانے کے شروع میں گرم تیل میں تڑکا دیں، یا رائتے کے لیے دہی میں ملائیں۔",
    },
  },
  "chilli-flakes": {
    ingredients: {
      en: "Crushed dried red chillies, seeds and skin. One ingredient only.",
      ur: "کٹی ہوئی سکھائی لال مرچیں، بیج اور چھلکا۔ صرف ایک جزو۔",
    },
    usage: {
      en: "Finish pizzas, noodles and fried rice. Crush finer between your fingers for more heat.",
      ur: "پیزا، نوڈلز اور فرائیڈ رائس پر آخر میں چھڑکیں۔ زیادہ تیزی کے لیے انگلیوں سے مزید کچلیں۔",
    },
  },
  "fennel-seeds": {
    ingredients: {
      en: "100% whole fennel seeds (Foeniculum vulgare).",
      ur: "100% سونف کے ثابت دانے (Foeniculum vulgare)۔",
    },
    usage: {
      en: "Chew after a meal, or crush into biryani and fish. Toast lightly to wake the anise note.",
      ur: "کھانے کے بعد چبائیں، یا بریانی اور مچھلی میں کچل کر ڈالیں۔ ہلکا بھوننے سے سونف کی مہک کھلتی ہے۔",
    },
  },
};

/** Same for every pouch — stated once, shown wherever facts are listed. */
export const PACKED_IN: Bilingual = {
  en: "Packed in Karachi in a facility that also handles mustard and sesame.",
  ur: "کراچی میں پیک کیا گیا، ایسی جگہ جہاں سرسوں اور تل بھی سنبھالے جاتے ہیں۔",
};

export const STORAGE: Bilingual = {
  en: "Store airtight, away from sunlight and steam. Best within 6–9 months of the grind date printed on the pouch.",
  ur: "ہوا بند ڈبے میں، دھوپ اور بھاپ سے دور رکھیں۔ تھیلی پر لکھی پیسنے کی تاریخ سے 6–9 ماہ تک بہترین۔",
};

export function productFacts(slug: string, locale: Locale) {
  const facts = PRODUCT_FACTS[slug];
  if (!facts) return null;
  return {
    ingredients: locale === "ur" ? facts.ingredients.ur : facts.ingredients.en,
    usage: locale === "ur" ? facts.usage.ur : facts.usage.en,
    packedIn: locale === "ur" ? PACKED_IN.ur : PACKED_IN.en,
    storage: locale === "ur" ? STORAGE.ur : STORAGE.en,
  };
}
