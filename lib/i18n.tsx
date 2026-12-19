"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "ar" | "en";

const STORAGE_KEY = "language";

const dict = {
  appTitle: { ar: "دليل الكتب", en: "Book Guide" },
  appSubtitle: {
    ar: "بحث واحد لكل مكتبات عمان",
    en: "One search for every bookstore in Oman",
  },
  participatingStores: { ar: "المكتبات المشاركة", en: "Participating Bookstores" },
  notFoundTitle: { ar: "عذراً، لم يتم العثور على الكتاب", en: "Sorry, book not found" },
  notFoundSubtitle: {
    ar: "يرجى التحقق من العنوان أو المحاولة مرة أخرى لاحقاً",
    en: "Please check the title or try again later.",
  },
  clearSearchButton: { ar: "مسح البحث", en: "Clear search" },
  stockLastLeft: { ar: "آخر {n} نسخ", en: "Last {n} left" },
  searchPlaceholder: { ar: "ابحث بالعنوان أو المؤلف أو ISBN...", en: "Search by title, author or ISBN..." },
  regionLabel: { ar: "المحافظة", en: "Governorate" },
  regionPlaceholder: { ar: "اختر محافظتك", en: "Select your governorate" },
  budgetLabel: { ar: "الميزانية (ر.ع)", en: "Budget (OMR)" },
  budgetPlaceholder: { ar: "اختياري", en: "Optional" },
  inStockOnlyLabel: { ar: "المتوفر فقط", en: "In stock only" },
  sortByTotalLabel: { ar: "الترتيب حسب التكلفة الإجمالية", en: "Sort by total cost" },
  cheapestBadge: { ar: "الأرخص إجمالاً", en: "Cheapest total" },
  fastestBadge: { ar: "الأسرع توصيلاً", en: "Fastest delivery" },
  withinBudgetBadge: { ar: "ضمن الميزانية", en: "Within budget" },
  buyButton: { ar: "اشترِ من المتجر", en: "Buy" },
  inStock: { ar: "متوفر", en: "In stock" },
  outOfStock: { ar: "غير متوفر", en: "Out of stock" },
  deliveryFeeLabel: { ar: "التوصيل", en: "Delivery" },
  deliveryUnknown: { ar: "سيتم تحديده", en: "TBD" },
  totalLabel: { ar: "الإجمالي", en: "Total" },
  estimatedDaysLabel: { ar: "مدة التوصيل", en: "Delivery time" },
  freeShipping: { ar: "توصيل مجاني", en: "Free shipping" },
  emptyState: { ar: "لم يتم العثور عليه في أي متجر", en: "Not found in any store" },
  searchHint: { ar: "ابدأ بكتابة اسم الكتاب أو المؤلف", en: "Start typing a book title or author" },
  languageToggle: { ar: "English", en: "العربية" },
  resultsCount: { ar: "نتيجة", en: "results" },
  lastUpdatedLabel: { ar: "آخر تحديث للبيانات", en: "Data last updated" },
  backLabel: { ar: "رجوع", en: "Back" },
  bookNotFoundTitle: { ar: "لم يتم العثور على هذا الكتاب", en: "Book not found" },
  priceDroppedSection: { ar: "انخفض سعره", en: "Price dropped" },
  backInStockSection: { ar: "عاد للتوفر", en: "Back in stock" },
  under3OmrSection: { ar: "أقل من 3 ر.ع", en: "Under 3 OMR" },
  popularInOmanSection: { ar: "الأكثر رواجاً في عُمان", en: "Popular in Oman" },
  tabArabicBooks: { ar: "عربي", en: "Arabic" },
  tabEnglishBooks: { ar: "إنجليزي", en: "English" },
  myListTitle: { ar: "قائمتي", en: "My List" },
  myListEmpty: { ar: "قائمتك فارغة حالياً", en: "Your list is empty right now" },
  bestWayToBuyTitle: { ar: "أفضل طريقة للشراء", en: "Best way to buy your list" },
  planSingleStoreLabel: { ar: "الشراء من متجر واحد", en: "Buy from one store" },
  planSplitLabel: { ar: "الشراء من عدة متاجر", en: "Split across stores" },
  grandTotalLabel: { ar: "الإجمالي الكلي", en: "Grand total" },
  savingsLabel: { ar: "التوفير مقارنة بأغلى خيار", en: "Savings vs. the most expensive plan" },
  unavailableNote: {
    ar: "غير متوفرة حالياً في أي متجر:",
    en: "Not currently available anywhere:",
  },
  storesPageTitle: { ar: "المتاجر", en: "Stores" },
  cityLabel: { ar: "المدينة", en: "City" },
  booksInSampleLabel: { ar: "كتاب في العينة الحالية", en: "books in current sample" },
  flatFeeDescription: { ar: "رسم توصيل ثابت", en: "Flat delivery fee" },
  byRegionFeeDescription: { ar: "يختلف حسب المحافظة", en: "Varies by governorate" },
  freeOverDescription: { ar: "توصيل مجاني فوق", en: "Free shipping over" },
  visitStoreLabel: { ar: "زيارة المتجر", en: "Visit store" },
  shareOnWhatsappLabel: { ar: "مشاركة عبر واتساب", en: "Share on WhatsApp" },
  copyLinkLabel: { ar: "نسخ الرابط", en: "Copy link" },
  linkCopiedLabel: { ar: "تم نسخ الرابط", en: "Link copied" },
  aboutPageTitle: { ar: "عن الموقع وكيف يعمل", en: "About & how it works" },
  aboutIntroTitle: { ar: "ما هو دليل الكتب؟", en: "What is BookGuide?" },
  aboutIntroBody: {
    ar: "دليل الكتب يجمع أسعار وتوفر الكتب من أربع مكتبات عُمانية في مكان واحد، حتى تتمكن من مقارنة السعر الإجمالي (السعر + التوصيل) قبل الشراء.",
    en: "BookGuide pulls together prices and availability from four Omani bookstores in one place, so you can compare the total cost (price + delivery) before you buy.",
  },
  howItWorksTitle: { ar: "كيف يعمل", en: "How it works" },
  howItWorksStep1: {
    ar: "ابحث بعنوان الكتاب أو اسم المؤلف أو رقم ISBN، بالعربية أو الإنجليزية.",
    en: "Search by title, author, or ISBN, in Arabic or English.",
  },
  howItWorksStep2: {
    ar: "اختر محافظتك لحساب رسوم التوصيل الصحيحة لكل متجر.",
    en: "Pick your governorate so delivery fees are calculated correctly for each store.",
  },
  howItWorksStep3: {
    ar: "قارن السعر والتوفر والتكلفة الإجمالية لكل متجر، واختر الأنسب لك.",
    en: "Compare price, stock, and total cost across stores, and pick what works best for you.",
  },
  aboutLimitationsTitle: { ar: "حدود هذا الموقع", en: "Limitations of this site" },
  aboutLimitationsBody: {
    ar: "هذا مشروع جامعي صغير، وليس نظامًا تجاريًا كاملاً. نغطي عينة من كتب كل متجر فقط، وليس كامل الكتالوج، لذا قد لا يظهر كل كتاب تبحث عنه. رسوم التوصيل مبسّطة أيضًا، وقد لا تعكس كل حالة استثنائية.",
    en: "This is a small university project, not a full commercial system. We cover a sample of each store's books, not their entire catalog, so a search may not always find what you're looking for. Delivery fees are also simplified and may not cover every edge case.",
  },
  aboutLinkLabel: { ar: "عن الموقع", en: "About" },
  switchToDarkModeLabel: { ar: "الوضع الداكن", en: "Dark mode" },
  switchToLightModeLabel: { ar: "الوضع الفاتح", en: "Light mode" },
  footerDisclaimer: {
    ar: "الأسعار والتوفر تقريبية وقد تتغير. يُرجى التأكد من السعر والتوفر على موقع المتجر قبل الشراء.",
    en: "Prices and stock are approximate and may change. Please confirm on the store's own site before buying.",
  },
  recommendNavLabel: { ar: "اقترح كتاباً", en: "Recommend" },
  recommendPageTitle: { ar: "اقترح لي كتاباً", en: "Recommend me a book" },
  genreLabel: { ar: "النوع", en: "Genre" },
  genreAny: { ar: "أي نوع", en: "Any genre" },
  genreFiction: { ar: "روايات وقصص", en: "Fiction" },
  genreSelfDevelopment: { ar: "تطوير الذات", en: "Self-development" },
  genreChildren: { ar: "كتب الأطفال", en: "Children" },
  genreReligion: { ar: "كتب دينية", en: "Religion" },
  genreHistory: { ar: "تاريخ", en: "History" },
  genreOman: { ar: "كتب عن عُمان", en: "Books about Oman" },
  languageFilterLabel: { ar: "اللغة", en: "Language" },
  languageAny: { ar: "أي لغة", en: "Any language" },
  languageArabicOption: { ar: "العربية", en: "Arabic" },
  languageEnglishOption: { ar: "الإنجليزية", en: "English" },
  maxPriceLabel: { ar: "أقصى سعر (ر.ع)", en: "Maximum price (OMR)" },
  surpriseMeButton: { ar: "فاجئني", en: "Surprise me" },
  surpriseResultTitle: { ar: "اختيارنا العشوائي لك", en: "Your random pick" },
  cheapestAtLabel: { ar: "الأرخص من", en: "Cheapest at" },
  recommendNoMatchTitle: { ar: "لم نجد كتباً مطابقة", en: "No matching books found" },
  recommendNoMatchHint: {
    ar: "جرّب ميزانية أعلى أو اختر \"أي نوع\".",
    en: "Try a higher budget or \"any\" genre.",
  },
  relatedBooksTitle: { ar: "قد يعجبك أيضاً", en: "You may also like" },
  homeNavLabel: { ar: "الرئيسية", en: "Home" },
  menuLabel: { ar: "القائمة", en: "Menu" },
  seeAllLabel: { ar: "عرض الكل", en: "See all" },
  whatYouCanDoTitle: { ar: "ماذا يمكنك أن تفعل", en: "What you can do" },
  featureSearchTitle: { ar: "ابحث وقارن الأسعار", en: "Search & compare prices" },
  featureStoresTitle: { ar: "مكتباتنا", en: "Our bookstores" },
  sectionNotFoundTitle: { ar: "لا توجد نتائج", en: "No results" },
  notFoundExternalHint: {
    ar: "قد لا تتضمن عينتنا كل كتاب. ابحث عنه مباشرة في كل متجر:",
    en: "Our sample may not include every book. Search for it directly in each store:",
  },
} as const;

export type TranslationKey = keyof typeof dict;

export function translate(lang: Lang, key: TranslationKey): string {
  return dict[key][lang];
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // localStorage unavailable - fall back to default language
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount, not derived from props/state
    if (saved === "ar" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage unavailable - language choice just won't persist
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: (key) => translate(lang, key) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
