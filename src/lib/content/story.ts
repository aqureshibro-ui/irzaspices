import type { Bilingual } from "./landing";

export type Chapter = {
  id: string;
  num: string;
  kicker: Bilingual;
  title: Bilingual;
  accent: Bilingual;
  body: Bilingual;
  facts: Array<{ label: Bilingual; value: Bilingual }>;
  image: string;
};

/**
 * Morpho-style chaptered story: four numbered moments between
 * the farm and the kitchen. Typographic, not photographic.
 */
export const CHAPTERS: Chapter[] = [
  {
    id: "source",
    num: "01",
    kicker: { en: "The source", ur: "ذریعہ" },
    title: { en: "Chosen by hand,", ur: "ہاتھ سے چنا،" },
    accent: { en: "not by grade.", ur: "درجے سے نہیں۔" },
    body: {
      en: "We buy from growers we know by name in Sindh and Punjab, at harvest, in small lots. If a sack smells flat or the colour is off, it never reaches the grinder.",
      ur: "ہم سندھ اور پنجاب کے اُن کاشتکاروں سے خریدتے ہیں جنہیں ہم نام سے جانتے ہیں، فصل کے وقت، چھوٹے حصوں میں۔ اگر بوری کی خوشبو پھیکی ہو یا رنگ خراب ہو، تو وہ پتھر تک نہیں پہنچتی۔",
    },
    facts: [
      { label: { en: "Region", ur: "علاقہ" }, value: { en: "Sindh & Punjab", ur: "سندھ و پنجاب" } },
      { label: { en: "Harvest", ur: "فصل" }, value: { en: "Feb – Mar", ur: "فروری – مارچ" } },
      { label: { en: "Selection", ur: "چنائی" }, value: { en: "By hand", ur: "ہاتھ سے" } },
    ],
    image: "/products/black-pepper-studio.jpg",
  },
  {
    id: "dry",
    num: "02",
    kicker: { en: "The dry", ur: "خشکی" },
    title: { en: "Sun-dried on jute,", ur: "جوت کے بوریوں پر دھوپ میں خشک،" },
    accent: { en: "never in a kiln.", ur: "بھٹی میں کبھی نہیں۔" },
    body: {
      en: "Five to seven days on open jute, turned by hand each morning. Slow drying keeps the volatile oils that a hot kiln burns away, which is why a pinch of ours goes further.",
      ur: "پانچ سے سات دن کھلی جوت پر، ہر صبح ہاتھ سے پلٹتے ہوئے۔ آہستہ خشک ہونے سے وہ تیل بچ جاتے ہیں جو گرم بھٹی جلا دیتی ہے، اسی لیے ہمارا ایک چٹکی بھر کافی ہوتا ہے۔",
    },
    facts: [
      { label: { en: "Drying", ur: "خشکی" }, value: { en: "5 – 7 days", ur: "5 – 7 دن" } },
      { label: { en: "Method", ur: "طریقہ" }, value: { en: "Open sun", ur: "کھلی دھوپ" } },
      { label: { en: "Additives", ur: "ملوٹ" }, value: { en: "None", ur: "کوئی نہیں" } },
    ],
    image: "/products/red-chilli-powder-studio.jpg",
  },
  {
    id: "grind",
    num: "03",
    kicker: { en: "The grind", ur: "پیسائی" },
    title: { en: "Stone-ground cold,", ur: "پتھر پر ٹھنڈا پیسا،" },
    accent: { en: "twelve kilos at a time.", ur: "ایک وقت میں بارہ کلو۔" },
    body: {
      en: "Our mill turns slowly enough that the powder never heats past warm to the touch. Steel burrs are faster; they also cook the spice. We chose slow.",
      ur: "ہماری چکی اتنی آہستہ چلتی ہے کہ پاؤڈر ہاتھ لگانے سے زیادہ گرم نہیں ہوتا۔ سٹیل کے بلیڈ تیز ہوتے ہیں، مگر مصالحہ پکا بھی دیتے ہیں۔ ہم نے آہستہ کو چنا۔",
    },
    facts: [
      { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Stone", ur: "پتھر" } },
      { label: { en: "Batch", ur: "بیچ" }, value: { en: "12 kg", ur: "12 کلو" } },
      { label: { en: "Heat", ur: "حرارت" }, value: { en: "Cold", ur: "ٹھنڈی" } },
    ],
    image: "/products/turmeric-powder-studio.jpg",
  },
  {
    id: "pack",
    num: "04",
    kicker: { en: "The pack", ur: "پیکنگ" },
    title: { en: "Sealed within forty-eight hours,", ur: "اڑتالیس گھنٹوں میں سیل،" },
    accent: { en: "dated by lot.", ur: "بیچ کے نمبر کے ساتھ۔" },
    body: {
      en: "Every pouch carries the week it was ground. Nothing sits in a warehouse waiting for a buyer. We grind to the week's orders, then ship.",
      ur: "ہر تھیلی پر وہ ہفتہ لکھا ہوتا ہے جس میں وہ پیسی گئی۔ کوئی چیز گودام میں خریدار کا انتظار نہیں کرتی۔ ہم ہفتے کے آرڈر کے مطابق پیستے ہیں، پھر بھیجتے ہیں۔",
    },
    facts: [
      { label: { en: "Packing", ur: "پیکنگ" }, value: { en: "< 48 hrs", ur: "48 گھنٹے سے کم" } },
      { label: { en: "Cadence", ur: "ترتیب" }, value: { en: "Weekly", ur: "ہفتہ وار" } },
      { label: { en: "Traceability", ur: "شناخت" }, value: { en: "By lot", ur: "بیچ کے مطابق" } },
    ],
    image: "/products/garam-masala-studio.jpg",
  },
];

export type Band = {
  id: string;
  num: string;
  title: Bilingual;
  accent?: Bilingual;
  body: Bilingual;
  proof: Bilingual[];
  image: string;
  href: string;
  linkLabel: Bilingual;
};

/** Apocalypse-style alternating feature bands. */
export const BANDS: Band[] = [
  {
    id: "nothing-added",
    num: "01",
    title: { en: "Nothing added.", ur: "کچھ نہیں ملا۔" },
    accent: { en: "Nothing taken out.", ur: "کچھ نکالا بھی نہیں۔" },
    body: {
      en: "No fillers, no artificial colour and nothing to stop it caking. The pouch lists one ingredient: the spice.",
      ur: "نہ ملاوٹ، نہ مصنوعی رنگ، نہ نمی روکنے والے مرکبات۔ تھیلی پر صرف ایک جزو لکھا ہے: مصالحہ۔",
    },
    proof: [
      { en: "No fillers", ur: "کوئی ملاوٹ نہیں" },
      { en: "No colour", ur: "کوئی رنگ نہیں" },
      { en: "No preservatives", ur: "کوئی محفوظ کن نہیں" },
    ],
    image: "/products/red-chilli-powder-studio.jpg",
    href: "/shop",
    linkLabel: { en: "See what's inside", ur: "دیکھیں اندر کیا ہے" },
  },
  {
    id: "fresh",
    num: "02",
    title: { en: "Ground this week,", ur: "اسی ہفتے پیسا،" },
    accent: { en: "not last year.", ur: "پچھلے سال نہیں۔" },
    body: {
      en: "Supermarket jars can sit for eighteen months before you open them. We grind to the week's orders, so what you open is days old rather than seasons old.",
      ur: "سپر مارکیٹ کے مرتبان کھولنے سے پہلے اٹھارہ ماہ پڑے رہ سکتے ہیں۔ ہم ہفتے کے آرڈر پر پیستے ہیں، تو جو خوشبو آپ کو ملتی ہے وہ دنوں پرانی ہے، موسموں پرانی نہیں۔",
    },
    proof: [
      { en: "Milled weekly", ur: "ہفتہ وار پیسائی" },
      { en: "Sealed < 48 hrs", ur: "48 گھنٹے میں سیل" },
      { en: "Lot dated", ur: "بیچ نمبر کے ساتھ" },
    ],
    image: "/products/cumin-powder-studio.jpg",
    href: "/process",
    linkLabel: { en: "How we make it", ur: "ہم کیسے بناتے ہیں" },
  },
  {
    id: "family",
    num: "03",
    title: { en: "A family name", ur: "ایک خاندان کا نام" },
    accent: { en: "on every pouch.", ur: "ہر تھیلی پر۔" },
    body: {
      en: "IRZA is not a label bought from a factory. It is a Karachi kitchen that started grinding for neighbours in 2019 and still uses the same recipe.",
      ur: "IRZA کسی فیکٹری سے خریدا ہوا نام نہیں۔ یہ کراچی کا ایک باورچی خانہ ہے جس نے 2019 میں پڑوسیوں کے لیے پیسنا شروع کیا اور بڑھنے کے لیے ترکیب نہیں بدلی۔",
    },
    proof: [
      { en: "Family run", ur: "خاندانی کاروبار" },
      { en: "Since 2019", ur: "2019 سے" },
      { en: "Karachi, Pakistan", ur: "کراچی، پاکستان" },
    ],
    image: "/products/garam-masala-studio.jpg",
    href: "/story",
    linkLabel: { en: "Read our story", ur: "ہماری کہانی پڑھیں" },
  },
];

export type Bundle = {
  id: string;
  name: Bilingual;
  blurb: Bilingual;
  items: Bilingual[];
  price: string;
  was?: string;
  badge?: Bilingual;
  featured?: boolean;
  href: string;
};

/** Apocalypse-style bundle / pricing block. */
export const BUNDLES: Bundle[] = [
  {
    id: "starter",
    name: { en: "The Starter Trio", ur: "ابتدائی تین" },
    blurb: {
      en: "The three spices every Pakistani kitchen runs out of first.",
      ur: "وہ تین مصالحے جو ہر پاکستانی کچن میں سب سے پہلے ختم ہوتے ہیں۔",
    },
    items: [
      { en: "Black Pepper · 250g", ur: "کالی مرچ · 250 گرام" },
      { en: "Turmeric Powder · 250g", ur: "ہلدی پاؤڈر · 250 گرام" },
      { en: "Red Chilli Powder · 250g", ur: "لال مرچ پاؤڈر · 250 گرام" },
    ],
    price: "PKR 1,290",
    was: "PKR 1,400",
    href: "/shop",
  },
  {
    id: "kitchen",
    name: { en: "The Kitchen Eight", ur: "کچن آٹھ" },
    blurb: {
      en: "Our whole shelf in one box: every spice we grind, ground this week.",
      ur: "ہماری پوری الماری ایک ڈبے میں: ہر مصالحہ، اسی ہفتے پیسا ہوا۔",
    },
    items: [
      { en: "All 8 spices · 250g each", ur: "تمام 8 مصالحے · 250 گرام ہر ایک" },
      { en: "Eight resealable pouches", ur: "آٹھ دوبارہ بند ہونے والے پیکٹ" },
      { en: "Printed lot & grind date", ur: "بیچ اور پیسائی کی تاریخ" },
    ],
    price: "PKR 2,690",
    was: "PKR 3,320",
    badge: { en: "Save 19%", ur: "19% بچت" },
    featured: true,
    href: "/shop",
  },
  {
    id: "gift",
    name: { en: "The Gift Box", ur: "تحفہ ڈبہ" },
    blurb: {
      en: "Three blends, a brass spoon, and a card in your own words.",
      ur: "تین مرکبات، ایک پیتل کا چمچ، اور آپ کے اپنے الفاظ میں ایک کارڈ۔",
    },
    items: [
      { en: "Garam Masala · Fennel · Chilli Flakes", ur: "گرم مصالحہ · سونف · مرچ کے پھلے" },
      { en: "Brass measuring spoon", ur: "پیتل کا چمچ" },
      { en: "Handwritten note card", ur: "ہاتھ سے لکھا کارڈ" },
    ],
    price: "PKR 1,890",
    href: "/shop",
  },
];

/** Rye Island-style spec lines for the product rail. */
export const RAIL_SPECS: Record<string, Array<{ label: Bilingual; value: Bilingual }>> = {
  "black-pepper": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Sindh", ur: "سندھ" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Coarse", ur: "موٹی" } },
    { label: { en: "Note", ur: "ذائقہ" }, value: { en: "Wood · Heat", ur: "لکڑی · تیزی" } },
  ],
  "garam-masala": [
    { label: { en: "Type", ur: "قسم" }, value: { en: "Blend of 9", ur: "9 کا مرکب" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Fine", ur: "باریک" } },
    { label: { en: "Note", ur: "ذائقہ" }, value: { en: "Warm · Sweet", ur: "گرم · میٹھا" } },
  ],
  "turmeric-powder": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Punjab", ur: "پنجاب" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Fine", ur: "باریک" } },
    { label: { en: "Note", ur: "ذائقہ" }, value: { en: "Earthy · Bright", ur: "زمینی · چمکدار" } },
  ],
  "red-chilli-powder": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Sindh", ur: "سندھ" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Fine", ur: "باریک" } },
    { label: { en: "Heat", ur: "تیزی" }, value: { en: "High", ur: "زیادہ" } },
  ],
  "coriander-powder": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Punjab", ur: "پنجاب" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Fine", ur: "باریک" } },
    { label: { en: "Note", ur: "ذائقہ" }, value: { en: "Citrus · Green", ur: "ترش · ہرا" } },
  ],
  "cumin-powder": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Balochistan", ur: "بلوچستان" } },
    { label: { en: "Grind", ur: "پیسائی" }, value: { en: "Fine", ur: "باریک" } },
    { label: { en: "Note", ur: "ذائقہ" }, value: { en: "Nutty · Deep", ur: "خشک میوہ · گہرا" } },
  ],
  "chilli-flakes": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Sindh", ur: "سندھ" } },
    { label: { en: "Cut", ur: "کٹائی" }, value: { en: "Crushed", ur: "کچلا" } },
    { label: { en: "Heat", ur: "تیزی" }, value: { en: "Medium", ur: "درمیانہ" } },
  ],
  "fennel-seeds": [
    { label: { en: "Origin", ur: "علاقہ" }, value: { en: "Punjab", ur: "پنجاب" } },
    { label: { en: "Form", ur: "شکل" }, value: { en: "Whole", ur: "ثابت" } },
    { label: { en: "Note", ur: "ذائقہ" }, value: { en: "Sweet · Anise", ur: "میٹھا · سونف" } },
  ],
};

export const RAIL_HEADING = {
  eyebrow: { en: "The shelf", ur: "الماری" },
  title: { en: "Eight spices.", ur: "آٹھ مصالحے۔" },
  titleRest: { en: "Nothing else in the bag.", ur: "تھیلی میں کچھ اور نہیں۔" },
  sub: {
    en: "Every pouch is a fixed 250 g, milled in small batches and dated by lot — so the price tells you exactly what you are buying.",
    ur: "ہر پیکٹ مقررہ 250 گرام کا ہے، چھوٹے بیچ میں پیسا گیا اور بیچ نمبر کے ساتھ — تاکہ قیمت بتا دے کہ آپ کیا خرید رہے ہیں۔",
  },
};

export const CHAPTER_HEADING = {
  eyebrow: { en: "The making", ur: "بنانے کا سفر" },
  title: { en: "How a spice gets from the farm to your kitchen.", ur: "مصالحہ کھیت سے آپ کے کچن تک کیسے پہنچتا ہے۔" },
  sub: {
    en: "No shortcuts and no anonymous suppliers, just a slow-running spice business.",
    ur: "کوئی شارٹ کٹ نہیں، کوئی گم نام سپلائر نہیں، بس مصالحے کا آہستہ طریقہ۔",
  },
};

export const BANDS_HEADING = {
  eyebrow: { en: "Why it tastes different", ur: "ذائقہ کیوں مختلف ہے" },
  title: {
    en: "Three promises in every pouch.",
    ur: "تین وعدے جو ہر تھیلی میں پورے ہوتے ہیں۔",
  },
  sub: {
    en: "The things we refuse to do, and the reason a smaller pinch flavours more.",
    ur: "وہ چیزیں جو ہم نہیں کرتے، اور یہی وجہ ہے کہ تھوڑا سا مصالحہ زیادہ ذائقہ دیتا ہے۔",
  },
};

export const BUNDLES_HEADING = {
  eyebrow: { en: "Buy together", ur: "اکٹھا خریدیں" },
  title: { en: "Build a shelf, not a single jar.", ur: "الماری بنائیں، ایک مرتبان نہیں۔" },
  sub: {
    en: "Each box is priced as one pack, with the saving shown against buying the pouches separately.",
    ur: "ہر ڈبے کی ایک پیک قیمت ہے، اور الگ الگ پیکٹ خریدنے کے مقابلے میں بچت سامنے لکھی ہے۔",
  },
};
