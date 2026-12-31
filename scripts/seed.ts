/**
 * Seed the catalog: categories + 8 IRZA products (250g pouches).
 * Run: npm run db:seed
 */
import { db } from "../src/lib/db";
import {
  categories,
  products,
  productVariants,
  admins,
} from "../src/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { scrypt, randomBytes } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

const categoryData = [
  {
    slug: "whole-spices",
    name: { en: "Whole Spices", ur: "ہوائی مصالحے" },
    description: {
      en: "Hand-selected whole spices, sun-dried for maximum aroma.",
      ur: "چنے ہوئے ہوائی مصالحے، زیادہ سے زیادہ خوشبو کے لیے دھوپ میں خشک کیے ہوئے۔",
    },
    coverImage: "/products/black-pepper.png",
    sortOrder: 1,
  },
  {
    slug: "ground-spices",
    name: { en: "Ground Spices", ur: "پسے ہوئے مصالحے" },
    description: {
      en: "Stone-ground fresh in small batches. Nothing added, ever.",
      ur: "چھوٹے بیچوں میں پتھر پر تازہ پیسے ہوئے۔ کچھ بھی نہیں ملا۔",
    },
    coverImage: "/products/turmeric-powder.png",
    sortOrder: 2,
  },
  {
    slug: "masala-blends",
    name: { en: "Masala Blends", ur: "مصالہ مرکبات" },
    description: {
      en: "Family recipes, ground to order. The taste of a Karachi kitchen.",
      ur: "گھرانے کی ترکیبیں، حسبِ ضرورت پیسی ہوئیں۔ کراچی کی باورچی خانے کا ذائقہ۔",
    },
    coverImage: "/products/garam-masala.png",
    sortOrder: 3,
  },
];

type ProductSeed = {
  slug: string;
  name: { en: string; ur: string };
  tagline: { en: string; ur: string };
  description: { en: string; ur: string };
  highlights: { en: string[]; ur: string[] };
  categoryId: number;
  price: number;
  compareAtPrice?: number;
  images: string[];
  featured?: boolean;
  bestseller?: boolean;
  stock: number;
  origin: { en: string; ur: string };
};

const productData: ProductSeed[] = [
  {
    slug: "black-pepper",
    name: { en: "Black Pepper", ur: "کالی مرچ" },
    tagline: { en: "Bold, sharp, and warming", ur: "تیز، تیکھا اور گرم" },
    description: {
      en: "Whole black peppercorns from the Malabar coast, sun-dried and packed within days of harvest. Aroma-forward with a long, clean heat that builds slowly on the tongue.",
      ur: "ملبار ساحل سے کالی مرچ کے دانے، دھوپ میں خشک کیے اور فصل کے چند ہی دنوں میں پیک کیے گئے۔ خوشبو سے بھرپور، زبان پر دیر تک رہنے والی صاف تیزی۔",
    },
    highlights: {
      en: [
        "100% whole peppercorns, no fillers",
        "Cold-ground to preserve essential oils",
        "Rich in piperine — aids digestion",
      ],
      ur: [
        "100% ہوائی مرچ کے دانے، کوئی ملاوٹ نہیں",
        "ضروری تیلوں کو محفوظ رکھنے کے لیے ٹھنڈا پیسا ہوا",
        "پیپرائن سے بھرپور — ہاضمے میں مددگار",
      ],
    },
    categoryId: 1,
    price: 590,
    compareAtPrice: 690,
    images: ["/products/black-pepper.png", "/products/irza-collection.png"],
    featured: true,
    bestseller: true,
    stock: 120,
    origin: { en: "Malabar Coast, India (sourced)", ur: "ملبار ساحل، ہندوستان (منتخب)" },
  },
  {
    slug: "garam-masala",
    name: { en: "Garam Masala", ur: "گرم مصالحہ" },
    tagline: { en: "Our family's signature blend", ur: "ہمارے گھرانے کا خاص مرکب" },
    description: {
      en: "Eleven spices, toasted whole and stone-ground the day you order. Cardamom, clove, cinnamon and black pepper in the ratio our grandmother perfected over forty years.",
      ur: "گیارہ مصالحے، سوٹے ہوئے اور آرڈر کے دن پتھر پر پیسے ہوئے۔ الائچی، لونگ، دارچینی اور کالی مرچ اس تناسب میں جو ہماری نانی نے چالیس سال میں مکمل کیا۔",
    },
    highlights: {
      en: [
        "11 whole spices, toasted fresh",
        "Stone-ground in small batches",
        "No anti-caking agents, no colour",
      ],
      ur: [
        "11 ہوائی مصالحے، تازہ سوٹے ہوئے",
        "چھوٹے بیچوں میں پتھر پر پیسے ہوئے",
        "کوئی جمع کرنے والا مادہ نہیں، کوئی رنگ نہیں",
      ],
    },
    categoryId: 3,
    price: 490,
    compareAtPrice: 590,
    images: ["/products/garam-masala.png", "/products/irza-collection.png"],
    featured: true,
    bestseller: true,
    stock: 95,
    origin: { en: "Karachi, Pakistan", ur: "کراچی، پاکستان" },
  },
  {
    slug: "turmeric-powder",
    name: { en: "Turmeric Powder", ur: "ہلدی پاؤڈر" },
    tagline: { en: "Deep gold, high curcumin", ur: "گہرا سونے کا رنگ، زیادہ کرکیمن" },
    description: {
      en: "Ladakh-grown turmeric, steam-dried and stone-ground to a fine velvet powder. Its colour stains the spoon — a proof of purity you can see before you taste it.",
      ur: "لداخت کی ہلدی، بھاپ میں خشک کی اور مہین مخملی پاؤڈر میں پتھر پر پیسی ہوئی۔ اس کا رنگ چمچے پر چھپ جاتا ہے — خالصتی کا ایس ثابت جو چکھنے سے پہلے نظر آتا ہے۔",
    },
    highlights: {
      en: [
        "Naturally high curcumin content",
        "Stone-ground, never irradiated",
        "Vibrant colour without additives",
      ],
      ur: [
        "فطری طور پر زیادہ کرکیمن",
        "پتھر پر پیسے ہوئے، کبھی شعاعی تباہی نہیں",
        "بغیر ملاوٹ کے چمکدار رنگ",
      ],
    },
    categoryId: 2,
    price: 390,
    compareAtPrice: 450,
    images: ["/products/turmeric-powder.png", "/products/irza-collection.png"],
    featured: true,
    bestseller: true,
    stock: 140,
    origin: { en: "Ladakh, India (sourced)", ur: "لداخت، ہندوستان (منتخب)" },
  },
  {
    slug: "red-chilli-powder",
    name: { en: "Red Chilli Powder", ur: "لال مرچ پاؤڈر" },
    tagline: { en: "Bright heat, zero colouring", ur: "چمکدار تیزی، صفر رنگ" },
    description: {
      en: "Kashmiri chillies for colour, Guntur for heat — blended for a red that comes from the pepper itself, never from an additive.",
      ur: "کشمیری مرچ رنگ کے لیے، گنتور مرچ تیزی کے لیے — ایک ایسے سرخ رنگ کے لیے ملا جو مرچ سے آتا ہے، کبھی ملاوٹ سے نہیں۔",
    },
    highlights: {
      en: ["Two-chilli blend for colour + heat", "No Sudan dye, no starch", "Sun-dried whole chillies"],
      ur: ["رنگ + تیزی کے لیے دو مرچوں کا مرکب", "سڈان رنگ نہیں، نشاستہ نہیں", "دھوپ میں خشک کی ہوئی ہوائی مرچیں"],
    },
    categoryId: 2,
    price: 420,
    images: ["/products/red-chilli-powder.png", "/products/irza-collection.png"],
    bestseller: true,
    stock: 110,
    origin: { en: "Kashmir & Guntur", ur: "کشمیر اور گنتور" },
  },
  {
    slug: "coriander-powder",
    name: { en: "Coriander Powder", ur: "دھنیا پاؤڈر" },
    tagline: { en: "Citrusy, floral, essential", ur: "تیزابی، پھولوں جیسی، ضروری" },
    description: {
      en: "Whole coriander seeds dry-roasted until they crackle, then ground coarse enough to keep their oils alive. The backbone of every desi curry.",
      ur: "ہوائی دھنیے کے دانے سوکھے بھنے جب تک چٹکے نہ ماریں، پھر اتنا موٹا پیسے ہوئے کہ ان کے تیل زندہ رہیں۔ ہر دیسی سالن کی ڈھال۔",
    },
    highlights: {
      en: ["Dry-roasted before grinding", "Coarse grind for maximum aroma", "Single-origin seeds"],
      ur: ["پیسنے سے پہلے سوکھا بھنا ہوا", "زیادہ خوشبو کے لیے موٹا پیسا", "ایک ہی پیداوار کے دانے"],
    },
    categoryId: 2,
    price: 350,
    images: ["/products/coriander-powder.png", "/products/irza-collection.png"],
    stock: 130,
    origin: { en: "Sindh, Pakistan", ur: "سندھ، پاکستان" },
  },
  {
    slug: "cumin-powder",
    name: { en: "Cumin Powder", ur: "زیرہ پاؤڈر" },
    tagline: { en: "Earthy and deeply savoury", ur: "مٹی جیسی اور گہرا ذائقہ" },
    description: {
      en: "Roasted cumin ground to a warm, nutty powder. One pinch transforms raita, rice, and grilled meats.",
      ur: "بھنا ہوا زیرہ گرم، مھوئے جیسے پاؤڈر میں پیسا ہوا۔ ایک چٹکی رائتہ، چاول اور گرل گوشت کو بدل دیتی ہے۔",
    },
    highlights: {
      en: ["Hand-roasted in small pans", "Earthy, smoky finish", "No rice adulteration"],
      ur: ["چھوٹی تیلوں میں ہاتھ سے بھنا ہوا", "مٹی اور دھواں جیسا ذائقہ", "چاول کی ملاوٹ نہیں"],
    },
    categoryId: 2,
    price: 380,
    images: ["/products/cumin-powder.png", "/products/irza-collection.png"],
    stock: 115,
    origin: { en: "Balochistan, Pakistan", ur: "بلوچستان، پاکستان" },
  },
  {
    slug: "chilli-flakes",
    name: { en: "Chilli Flakes", ur: "مرچ کے پھلے" },
    tagline: { en: "Rustic crush, honest heat", ur: "دیسی کچرا، ایماندار تیزی" },
    description: {
      en: "Coarsely crushed red chillies with their seeds — the flakes that make pizza, pickles and pakoras sing.",
      ur: "دانوں سمیت موٹی کچری ہوئی لال مرچیں — وہ پھلے جو پیزا، اچار اور پکوڑوں میں جان ڈال دیتے ہیں۔",
    },
    highlights: {
      en: ["Seeds included for authentic heat", "No added salt or starch", "Resealable pouch"],
      ur: ["اصل تیزی کے لیے دانے شامل", "کوئی نمک یا نشاستہ نہیں", "دوبارہ بند ہونے والا پیکٹ"],
    },
    categoryId: 1,
    price: 360,
    images: ["/products/chilli-flakes.png", "/products/irza-collection.png"],
    stock: 100,
    origin: { en: "Sindh, Pakistan", ur: "سندھ، پاکستان" },
  },
  {
    slug: "fennel-seeds",
    name: { en: "Fennel Seeds", ur: "سونف" },
    tagline: { en: "Sweet, cooling, digestif", ur: "میٹھی، ٹھنڈی، ہاضمے کیلیے" },
    description: {
      en: "Plump green fennel from the Punjab plains — the after-dinner ritual of every Pakistani home, packed fresh.",
      ur: "پنجاب کے میدانوں سے موٹی سبز سونف — ہر پاکستانی گھر کی کھانے کے بعد کی رسم، تازہ بھری ہوئی۔",
    },
    highlights: {
      en: ["Bright green, hand-sorted", "Naturally sweet after-meal aid", "Whole, never bruised"],
      ur: ["چمکدار سبز، ہاتھ سے چنی ہوئی", "فطری میٹھی کھانے کے بعد کی مدد", "ہوائی، کبھی کچی نہیں"],
    },
    categoryId: 1,
    price: 340,
    images: ["/products/fennel-seeds.png", "/products/irza-collection.png"],
    stock: 125,
    origin: { en: "Punjab, Pakistan", ur: "پنجاب، پاکستان" },
  },
];

/**
 * High-resolution studio shots (separate from the collection-photo crops).
 * Used as the primary PDP gallery image and for variant image switching.
 */
const STUDIO: Record<string, string> = {
  "black-pepper": "/products/black-pepper-studio.jpg",
  "garam-masala": "/products/garam-masala-studio.jpg",
  "turmeric-powder": "/products/turmeric-powder-studio.jpg",
  "red-chilli-powder": "/products/red-chilli-powder-studio.jpg",
  "coriander-powder": "/products/coriander-powder-studio.jpg",
  "cumin-powder": "/products/cumin-powder-studio.jpg",
  "chilli-flakes": "/products/chilli-flakes-studio.jpg",
  "fennel-seeds": "/products/fennel-seeds-studio.jpg",
};

/** Pack sizes sold for every product. Prices scale from the 250g base price. */
const PACK_SIZES = [
  { key: "100g", factor: 0.45, stockFactor: 1 },
  { key: "250g", factor: 1, stockFactor: 1 },
  { key: "500g", factor: 1.8, stockFactor: 0.25 },
] as const;

const round10 = (n: number) => Math.round(n / 10) * 10;

async function main() {
  console.log("Seeding IRZA catalog…");

  // Categories
  const insertedCats: Record<string, number> = {};
  for (const cat of categoryData) {
    const [row] = await db
      .insert(categories)
      .values(cat)
      .onConflictDoUpdate({ target: categories.slug, set: cat })
      .returning({ id: categories.id, slug: categories.slug });
    insertedCats[cat.slug] = row.id;
  }

  const catIdByIndex = [insertedCats["whole-spices"], insertedCats["ground-spices"], insertedCats["masala-blends"]];

  // Products
  for (const p of productData) {
    const { highlights, categoryId, ...rest } = p;
    const studio = STUDIO[p.slug] ?? `/products/${p.slug}.png`;
    const macro = `/products/${p.slug}-macro.jpg`;
    const gallery = [studio, macro];
    const values = {
      ...rest,
      images: gallery,
      variantImages: {
        "100g": [studio],
        "250g": gallery,
        "500g": [macro, studio],
      } as Record<string, string[]>,
      highlights: highlights.en.map((en, i) => ({ en, ur: highlights.ur[i] ?? en })),
      categoryId: catIdByIndex[categoryId - 1] ?? catIdByIndex[0]!,
      status: "active" as const,
    };
    const [row] = await db
      .insert(products)
      .values(values)
      .onConflictDoUpdate({ target: products.slug, set: values })
      .returning({ id: products.id });

    // Pack-size variants (100g / 250g / 500g)
    for (const [i, size] of PACK_SIZES.entries()) {
      await db
        .insert(productVariants)
        .values({
          productId: row.id,
          key: size.key,
          label: {
            en: `${size.key} pouch`,
            ur: `${size.key.replace("g", " گرام")} کا پیکٹ`,
          },
          price: size.key === "250g" ? null : round10(p.price * size.factor),
          stock: Math.max(1, Math.ceil(p.stock * size.stockFactor)),
          sortOrder: i + 1,
        })
        .onConflictDoUpdate({
          target: [productVariants.productId, productVariants.key],
          set: {
            label: {
              en: `${size.key} pouch`,
              ur: `${size.key.replace("g", " گرام")} کا پیکٹ`,
            },
            price: size.key === "250g" ? null : round10(p.price * size.factor),
            stock: Math.max(1, Math.ceil(p.stock * size.stockFactor)),
            sortOrder: i + 1,
          },
        });
    }
  }

  // Admin
  const email = process.env.ADMIN_EMAIL ?? "admin@irza.pk";
  const password = process.env.ADMIN_PASSWORD ?? "change-me-in-development";
  const existing = await db.select().from(admins).where(eq(admins.email, email));
  if (existing.length === 0) {
    await db.insert(admins).values({
      email,
      passwordHash: await hashPassword(password),
      name: "IRZA Admin",
      role: "owner",
    });
    console.log(`Created admin ${email}`);
  }

  const counts = {
    categories: (await db.select({ n: sql<number>`count(*)` }).from(categories))[0]?.n,
    products: (await db.select({ n: sql<number>`count(*)` }).from(products))[0]?.n,
    variants: (await db.select({ n: sql<number>`count(*)` }).from(productVariants))[0]?.n,
  };
  console.log("Done:", counts);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
