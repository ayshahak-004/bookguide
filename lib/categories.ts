import { normalizeArabic } from "./arabic";
import type { Book } from "./group";
import type { Listing } from "./types";

export type Genre = "oman" | "religion" | "children" | "history" | "selfDevelopment" | "fiction";

export const GENRES: Genre[] = ["fiction", "selfDevelopment", "children", "religion", "history", "oman"];

// None of the four stores' scrapers currently captures the store's own
// category/collection data (checked: no listing in data/catalog.json carries
// anything like it - Shopify's products.json would have `product_type`,
// Zid's product pages don't expose one at all in the JSON-LD this project
// scrapes). If `Listing` ever grows a `category_hint` field from a scraper
// update, prefer it here, over any listing with a hint, before falling back
// to keyword rules - this is the one place that would need to change.
// Until then every book is categorized by matching simple keyword lists
// against its (normalized) title and author, checked in a fixed priority
// order. This is necessarily approximate: many legitimate novels, memoirs
// or poetry collections don't contain any of these words and are left
// uncategorized (they still show up under "any genre", just not under a
// specific one) rather than being guessed into the wrong bucket.
const GENRE_KEYWORDS_RAW: Record<Genre, string[]> = {
  oman: ["عمان", "عماني", "عمانية", "oman"],
  religion: [
    "القرآن",
    "قرآن",
    "التوحيد",
    "توحيد",
    "الفقه",
    "فقه",
    "الحديث النبوي",
    "تفسير",
    "العقيدة",
    "عقيدة",
    "الإسلام",
    "إسلام",
    "اسلام",
    "التصوف",
    "تصوف",
    "النبوية",
    "نبوي",
    "السيرة النبوية",
    "الدعاء",
    "دعاء",
    "الشريعة",
    "شريعة",
    "فتاوى",
    "الفتوى",
    "الوحي",
    "آيات",
    "الحج",
    "islam",
    "quran",
  ],
  children: [
    "أطفال",
    "طفل",
    "طفولة",
    "يافعين",
    "الناشئة",
    "قصص مصورة",
    "ديزني",
    "kids",
    "children",
  ],
  history: [
    "التاريخ",
    "تاريخ",
    "الحضارة",
    "حضارة",
    "الإمبراطورية",
    "إمبراطورية",
    "امبراطورية",
    "التراث",
    "المؤرخ",
    "تاريخي",
    "history",
    "empire",
  ],
  selfDevelopment: [
    "تطوير الذات",
    "تطوير",
    "التنمية البشرية",
    "تنمية بشرية",
    "خطوات نحو النجاح",
    "النجاح",
    "عادات",
    "عادة",
    "التحفيز",
    "تحفيز",
    "إدارة الوقت",
    "ادارة الوقت",
    "القيادة",
    "مهارات",
    "الذكاء العاطفي",
    "كيف تتعامل",
    "كيف تتوقف",
    "كيف تغير",
    "نصيحة",
    "نصائح",
    "الثقة بالنفس",
    "قوة العقل",
    "سيطر على",
    "self-help",
    "self help",
    "habits",
  ],
  fiction: [
    "رواية",
    "روايات",
    "قصة",
    "قصص",
    "حكايات",
    "حكاية",
    "مسرحية",
    "قصيدة",
    "قصائد",
    "ديوان",
    "novel",
    "stories",
  ],
};

const GENRE_KEYWORDS: Record<Genre, string[]> = Object.fromEntries(
  (Object.entries(GENRE_KEYWORDS_RAW) as [Genre, string[]][]).map(([genre, words]) => [
    genre,
    words.map(normalizeArabic),
  ])
) as Record<Genre, string[]>;

export function categorize(book: Book): Genre | undefined {
  const haystack = normalizeArabic(`${book.title} ${book.author ?? ""}`);
  for (const genre of GENRES) {
    if (GENRE_KEYWORDS[genre].some((keyword) => haystack.includes(keyword))) {
      return genre;
    }
  }
  return undefined;
}

// Arabic-script check: anything with no Arabic letters is treated as
// English, which is accurate enough for this catalog (titles are either
// Arabic or Latin-script, never mixed scripts for the same book).
const ARABIC_LETTERS = /[؀-ۿ]/;

export function detectLanguage(text: string): "ar" | "en" {
  return ARABIC_LETTERS.test(text) ? "ar" : "en";
}

export function isInStock(book: Book): boolean {
  return book.listings.some((l) => l.in_stock);
}

export function cheapestPrice(book: Book, inStockOnly: boolean): number {
  const prices = book.listings
    .filter((l: Listing) => !inStockOnly || l.in_stock)
    .map((l) => l.price_omr);
  return prices.length > 0 ? Math.min(...prices) : Infinity;
}
