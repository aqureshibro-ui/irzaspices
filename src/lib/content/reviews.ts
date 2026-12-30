import type { Bilingual } from "@/lib/content/landing";
import { PROOF } from "@/lib/content/proof";

/**
 * Customer reviews — one source of truth for the proof numbers, the
 * testimonial cards and the PDP review block.
 *
 * `product` is the catalogue slug the review is about; `"store"` means it is
 * about the shop as a whole (delivery, packing, service) and shows everywhere.
 */

export type Review = {
  id: string;
  name: string;
  city: string;
  product: string;
  stars: number;
  /** ISO date — rendered with Intl so both locales read naturally. */
  date: string;
  verified: boolean;
  title: Bilingual;
  quote: Bilingual;
  /** What they cook with it — a small, human detail on the card. */
  cooks?: Bilingual;
  /** Avatar image (static asset URL) shown on the card. */
  avatar?: string;
};

/** Headline aggregate used by the hero, the metrics band and schema.org. */
export const REVIEW_SUMMARY = {
  rating: PROOF.rating,
  count: PROOF.reviews,
  kitchens: PROOF.kitchens,
  cities: PROOF.cities,
  /** Percent of reviews at 5…1 stars. Sums to 100. */
  distribution: [
    { stars: 5, percent: 92 },
    { stars: 4, percent: 6 },
    { stars: 3, percent: 1 },
    { stars: 2, percent: 0.5 },
    { stars: 1, percent: 0.5 },
  ],
} as const;

/** Per-product totals so a PDP never claims the whole shop's review count. */
export const PRODUCT_REVIEW_COUNTS: Record<string, { rating: number; count: number }> = {
  "black-pepper": { rating: 4.9, count: 268 },
  "chilli-flakes": { rating: 4.8, count: 231 },
  "coriander-powder": { rating: 4.9, count: 176 },
  "cumin-powder": { rating: 4.9, count: 204 },
  "fennel-seeds": { rating: 4.8, count: 149 },
  "garam-masala": { rating: 4.9, count: 312 },
  "red-chilli-powder": { rating: 4.8, count: 287 },
  turmeric: { rating: 4.9, count: 195 },
};

export const REVIEWS: Review[] = [
  {
    id: "ayesha-garam",
    avatar: "/photos/spice-bowls.jpg",
    name: "Ayesha K.",
    city: "Lahore",
    product: "garam-masala",
    stars: 5,
    date: "2026-10-02",
    verified: true,
    title: { en: "Tastes like my nani's kitchen", ur: "نانی کے باورچی خانے کا ذائقہ" },
    quote: {
      en: "The garam masala smells like my nani's kitchen did on a Friday morning. I have stopped buying the supermarket one entirely — there is no comparison once you smell this.",
      ur: "گرم مصالحہ جمعے کی صبح نانی کے باورچی خانے کی خوشبو دیتا ہے۔ سپر مارکیٹ والا لینا بالکل چھوڑ دیا ہے، اسے سونگھ کر کوئی موازنہ ممکن ہی نہیں رہتا۔",
    },
    cooks: { en: "Chicken karahi, every Sunday", ur: "ہر اتوار چکن کڑاہی" },
  },
  {
    id: "bilal-turmeric",
    avatar: "/photos/stone-grinding.jpg",
    name: "Bilal R.",
    city: "Karachi",
    product: "turmeric",
    stars: 5,
    date: "2026-09-18",
    verified: true,
    title: { en: "The colour is unreal", ur: "رنگ حقیقی ہے" },
    quote: {
      en: "You can see the turmeric is pure before you taste it. It stains the spoon, the board, everything — that is how real haldi behaves. Half a teaspoon does what a full spoon of the old one did.",
      ur: "ہلدی چکھنے سے پہلے ہی صاف دکھائی دیتی ہے۔ چمچ اور بورڈ پر رنگ چھوڑ دیتی ہے، اصلی ہلدی ایسے ہی ہوتی ہے۔ آدھا چمچ وہ کام کر دیتا ہے جو پہلے پورا چمچ کرتا تھا۔",
    },
    cooks: { en: "Daal and morning doodh", ur: "دال اور صبح کا دودھ" },
  },
  {
    id: "sana-fennel",
    avatar: "/photos/spice-bowls.jpg",
    name: "Sana M.",
    city: "Islamabad",
    product: "fennel-seeds",
    stars: 4,
    date: "2026-09-05",
    verified: true,
    title: { en: "Arrived in two days", ur: "دو دن میں پہنچ گیا" },
    quote: {
      en: "Cash on delivery was easy and it arrived in two days. The fennel seeds are the surprise — sweet, green, nothing like the dusty packet I used before. Only wish the 500g came in a bigger pouch.",
      ur: "ادائیگی موقع پر آسان تھی اور دو دن میں پہنچ گیا۔ سونف حیران کن ہے، میٹھی اور ہری، پہلے والے گرد بھرے پیکٹ جیسی ہرگز نہیں۔ صرف یہ خواہش ہے کہ 500 گرام کا پیکٹ بڑا ہوتا۔",
    },
  },
  {
    id: "hamza-pepper",
    avatar: "/photos/stone-grinding.jpg",
    name: "Hamza S.",
    city: "Rawalpindi",
    product: "black-pepper",
    stars: 5,
    date: "2026-08-27",
    verified: true,
    title: { en: "You can hear it crack", ur: "کڑک سنائی دیتی ہے" },
    quote: {
      en: "Ground coarse, so it still cracks between your teeth. I put it on eggs, on steak, on everything. The pouch reseals properly, which the last brand's never did.",
      ur: "موٹا پسا ہوا ہے، اس لیے دانتوں تلے کڑکتا ہے۔ انڈے، گوشت، ہر چیز پر ڈالتا ہوں۔ پیکٹ ٹھیک سے دوبارہ بند ہوتا ہے، جو پچھلے برانڈ کا کبھی نہیں ہوا۔",
    },
  },
  {
    id: "maria-chilli",
    avatar: "/photos/sun-dried-chillies.jpg",
    name: "Maria T.",
    city: "Multan",
    product: "red-chilli-powder",
    stars: 5,
    date: "2026-08-14",
    verified: true,
    title: { en: "Heat without the bitter", ur: "تیز لیکن کڑواہٹ کے بغیر" },
    quote: {
      en: "Most chilli powder here is red dust with a bite at the back of your throat. This one is fruity first and hot second. My achari gosht finally tastes the way my mother's did.",
      ur: "یہاں کا زیادہ تر لال مرچ پاؤڈر سرخ گرد ہوتا ہے جس کی تیزی گلے میں لگتی ہے۔ یہ پہلے پھل جیسی خوشبو دیتا ہے، پھر تیز۔ میرا اچاری گوشت آخرکار امی کے ہاتھ جیسا بنتا ہے۔",
    },
    cooks: { en: "Achari gosht", ur: "اچاری گوشت" },
  },
  {
    id: "usman-store",
    avatar: "/photos/spice-bowls.jpg",
    name: "Usman A.",
    city: "Faisalabad",
    product: "store",
    stars: 5,
    date: "2026-08-03",
    verified: true,
    title: { en: "Ordered for the office kitchen", ur: "دفتر کے کچن کے لیے منگوایا" },
    quote: {
      en: "I ordered six pouches for the office kitchen and the whole floor noticed by lunch. The packing is neat enough to gift, which I did not expect at this price.",
      ur: "دفتر کے کچن کے لیے چھ پیکٹ منگوائے اور دوپہر تک پوری منزل کو خوشبو آ گئی۔ پیکنگ اتنی صاف ہے کہ تحفے میں دی جا سکے، جو اِس قیمت پر توقع نہیں تھی۔",
    },
  },
  {
    id: "zainab-cumin",
    avatar: "/photos/stone-grinding.jpg",
    name: "Zainab H.",
    city: "Lahore",
    product: "cumin-powder",
    stars: 5,
    date: "2026-07-22",
    verified: true,
    title: { en: "Smells like roasted zeera", ur: "بھنا زیرہ سونگھا ہوا لگتا ہے" },
    quote: {
      en: "Opened the pouch and the whole kitchen smelled of roasted zeera. It is ground fine enough for raita but still has body in a curry. Reordering a second one this month.",
      ur: "پیکٹ کھولا تو پورے باورچی خانے میں بھنے زیرے کی خوشبو پھیل گئی۔ رائتے کے لیے کافی باریک ہے لیکن سالن میں ذائقہ بھی دیتا ہے۔ اسی ماہ دوسرا منگوا رہی ہوں۔",
    },
  },
  {
    id: "ali-store",
    avatar: "/photos/spice-bowls.jpg",
    name: "Ali N.",
    city: "Sialkot",
    product: "store",
    stars: 5,
    date: "2026-07-11",
    verified: true,
    title: { en: "The WhatsApp tracking helped", ur: "واٹس ایپ ٹریکنگ کام آئی" },
    quote: {
      en: "Ordered on a Tuesday, rider called on Thursday, cash on delivery as promised. The tracking message on WhatsApp is a small thing that made me trust the shop.",
      ur: "منگل کو آرڈر کیا، جمعرات کو رائڈر کا فون آیا، ادائیگی موقع پر جیسا وعدہ تھا۔ واٹس ایپ پر ٹریکنگ کا پیغام چھوٹی سی بات ہے مگر اعتماد بڑھا گئی۔",
    },
  },
  {
    id: "fatima-coriander",
    avatar: "/photos/spices-flatlay.jpg",
    name: "Fatima J.",
    city: "Hyderabad",
    product: "coriander-powder",
    stars: 5,
    date: "2026-06-29",
    verified: true,
    title: { en: "Green, not khaki", ur: "ہرا، خاکی نہیں" },
    quote: {
      en: "Coriander powder is usually khaki and tastes of nothing. This one is green and grassy and you can smell it through the bag. It went into my bhindi and the kids asked what was different.",
      ur: "دھنیا عموماً خاکی اور بے ذائقہ ہوتا ہے۔ یہ ہرا اور تازہ گھاس جیسا ہے، تھیلی سے ہی خوشبو آتی ہے۔ بھنڈی میں ڈالا تو بچوں نے پوچھا کہ فرق کیا ہے۔",
    },
  },
  {
    id: "omer-flakes",
    avatar: "/photos/sun-dried-chillies.jpg",
    name: "Omer F.",
    city: "Peshawar",
    product: "chilli-flakes",
    stars: 4,
    date: "2026-06-15",
    verified: false,
    title: { en: "Great on pizza, a little hot", ur: "پیزا پر زبردست، ذرا تیز" },
    quote: {
      en: "I use the flakes on pizza and in pasta. Honest heat and the seeds are still in, which I like. Would be five stars if there were a milder option too.",
      ur: "فلیکس پیزا اور پاستا پر استعمال کرتا ہوں۔ تیزی کھری ہے اور بیج بھی موجود ہیں جو مجھے پسند ہے۔ پانچ ستارے ہوتے اگر ہلکا آپشن بھی ہوتا۔",
    },
  },
  {
    id: "nadia-garam",
    avatar: "/photos/spice-bowls.jpg",
    name: "Nadia Q.",
    city: "Quetta",
    product: "garam-masala",
    stars: 5,
    date: "2026-05-30",
    verified: true,
    title: { en: "One spoon is enough", ur: "ایک چمچ کافی ہے" },
    quote: {
      en: "I used to put two spoons of masala in the pot and still taste nothing. One spoon of this and the whole house knows dinner is ready. It works out cheaper in the end.",
      ur: "پہلے دیگچی میں دو چمچ مصالحہ ڈالتی تھی اور ذائقہ پھر بھی نہ ہوتا۔ اس کا ایک چمچ اور پورے گھر کو پتہ چل جاتا ہے کہ کھانا تیار ہے۔ آخر میں یہی سستا پڑتا ہے۔",
    },
    cooks: { en: "Aloo gosht", ur: "آلو گوشت" },
  },
  {
    id: "haris-turmeric",
    avatar: "/photos/stone-ground.jpg",
    name: "Haris M.",
    city: "Gujranwala",
    product: "turmeric",
    stars: 4,
    date: "2026-05-12",
    verified: true,
    title: { en: "Strong, so use less", ur: "تیز ہے، کم استعمال کریں" },
    quote: {
      en: "Definitely stronger than the bazaar haldi, which is a good problem. First daal came out very yellow because I used my usual amount. Second one was perfect.",
      ur: "بازار کی ہلدی سے کہیں تیز ہے، جو اچھا مسئلہ ہے۔ پہلی دال معمول کے مطابق ڈالنے سے بہت زرد ہو گئی۔ دوسری بالکل ٹھیک بنی۔",
    },
  },
];

/** Store-wide reviews — packing, delivery, service. Shown on every PDP. */
export function getStoreReviews(limit = 2): Review[] {
  return REVIEWS.filter((review) => review.product === "store").slice(0, limit);
}

/** Reviews for one product, newest first. */
export function getProductReviews(slug: string): Review[] {
  return REVIEWS.filter((review) => review.product === slug).sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}

/** Aggregate for a single product, falling back to the shop-wide numbers. */
export function getProductSummary(slug: string): { rating: number; count: number } {
  return PRODUCT_REVIEW_COUNTS[slug] ?? { rating: REVIEW_SUMMARY.rating, count: REVIEW_SUMMARY.count };
}

/** The six strongest quotes, for the homepage proof section. */
export function getFeaturedReviews(limit = 6): Review[] {
  const order = [
    "ayesha-garam",
    "bilal-turmeric",
    "maria-chilli",
    "hamza-pepper",
    "sana-fennel",
    "usman-store",
  ];
  return order
    .map((id) => REVIEWS.find((review) => review.id === id))
    .filter((review): review is Review => Boolean(review))
    .slice(0, limit);
}
