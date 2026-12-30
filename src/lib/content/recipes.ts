/** Recipe copy shared by the recipes page and the homepage kitchen row. */

export type Recipe = {
  slug: string;
  time: { en: string; ur: string };
  serves: { en: string; ur: string };
  title: { en: string; ur: string };
  blurb: { en: string; ur: string };
  spices: string[];
  steps: { en: string[]; ur: string[] };
};

export const RECIPES: Recipe[] = [
  {
    slug: "karachi-karahi",
    time: { en: "40 min", ur: "40 منٹ" },
    serves: { en: "Serves 4", ur: "4 کے لیے" },
    title: { en: "Sunday Karahi", ur: "اتوار کا کڑاہی" },
    blurb: {
      en: "The Friday-night classic, built on cumin, coriander and our garam masala.",
      ur: "جمعہ رات کی کلاسک، زیرا، دھنیا اور ہمارے گرم مصالحے پر بنی ہے۔",
    },
    spices: ["cumin-powder", "coriander-powder", "garam-masala", "red-chilli-powder"],
    steps: {
      en: [
        "Heat oil, add sliced onions and fry till deep golden.",
        "Add chicken, sear hard on high heat for 6–8 minutes.",
        "Stir in 1 tsp cumin + 1 tsp coriander powder, cook 2 minutes.",
        "Add chopped tomatoes, cover, cook till oil separates.",
        "Finish with ½ tsp garam masala, green chillies and ginger julienne.",
      ],
      ur: [
        "تیل گرم کریں، پیاز ڈال کر گہرا سنہری ہونے تک بھونیں۔",
        "چکن ڈالیں، تیز آنچ پر 6–8 منٹ سیکیں۔",
        "1 چمچ زیرا + 1 چمچ دھنیا پاؤڈر ڈالیں، 2 منٹ پکائیں۔",
        "کٹے ٹماٹر ڈالیں، ڈھک کر تیل الگ ہونے تک پکائیں۔",
        "آدھا چمچ گرم مصالحہ، ہری مرچ اور ادرک لگائیں۔",
      ],
    },
  },
  {
    slug: "haldi-doodh",
    time: { en: "10 min", ur: "10 منٹ" },
    serves: { en: "Serves 1", ur: "1 کے لیے" },
    title: { en: "Golden Haldi Doodh", ur: "سنہری ہلدی دودھ" },
    blurb: {
      en: "Our winter ritual — real turmeric, black pepper, a whisper of fennel.",
      ur: "ہماری سردیوں کا رواج — اصل ہلدی، کالی مرچ، سونف کی اکھلاڑ۔",
    },
    spices: ["turmeric-powder", "black-pepper", "fennel-seeds"],
    steps: {
      en: [
        "Warm a cup of milk on low heat — do not boil hard.",
        "Whisk in ½ tsp turmeric and a pinch of black pepper.",
        "Add a small pinch of fennel seeds, simmer 3 minutes.",
        "Sweeten with honey off the heat. Drink warm.",
      ],
      ur: [
        "ایک کپ دودھ ہلکی آنچ پر گرم کریں — تیز نہ ابلائیں۔",
        "آدھا چمچ ہلدی اور کالی مرچ کی چٹکی گھولیں۔",
        "تھوڑی سی سونف ڈال کر 3 منٹ ہلکا ابلائیں۔",
        "آنچ سے اتار کر شہد ملائیں۔ گرم پیئیں۔",
      ],
    },
  },
  {
    slug: "chaat-masala-mix",
    time: { en: "15 min", ur: "15 منٹ" },
    serves: { en: "Serves 4", ur: "4 کے لیے" },
    title: { en: "Street-Style Aloo Chaat", ur: "گلی سٹائل آلو چاٹ" },
    blurb: {
      en: "Crisp potatoes, raw mango, and a chilli-flake kick at the end.",
      ur: "کرنچ آلو، کچا آم، اور آخر میں کٹی لال مرچ کا تیزہ۔",
    },
    spices: ["chilli-flakes", "cumin-powder", "black-pepper", "fennel-seeds"],
    steps: {
      en: [
        "Boil, cool and cube potatoes; pan-fry till crisp.",
        "Toss with chopped onion, tomato and raw mango.",
        "Dust with ½ tsp cumin, chilli flakes and black pepper.",
        "Finish with lemon and a pinch of roasted fennel powder.",
      ],
      ur: [
        "آلو ابلائیں، ٹھنڈے کر کے مربع کریں، کرنچ ہونے تک تلیں۔",
        "کٹی پیاز، ٹماٹر اور کچے آم کے ساتھ ملائیں۔",
        "آدھا چمچ زیرا، کٹی لال مرچ اور کالی مرچ چھڑکیں۔",
        "لیمن اور بھنا سونف پاؤڈر کی چٹکی سے مکمل کریں۔",
      ],
    },
  },
];
