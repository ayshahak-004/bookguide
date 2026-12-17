"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { computeHomeSections, type BookWithListing } from "@/lib/homeSections";
import { useLanguage, type TranslationKey } from "@/lib/i18n";
import { Header } from "@/components/Header";
import { BookTile } from "@/components/BookTile";

type SectionType = "priceDropped" | "backInStock" | "under3Omr" | "popular";

const SECTION_TITLE_KEY: Record<SectionType, TranslationKey> = {
  priceDropped: "priceDroppedSection",
  backInStock: "backInStockSection",
  under3Omr: "under3OmrSection",
  popular: "popularInOmanSection",
};

export default function SectionPage() {
  const { t } = useLanguage();
  const params = useParams<{ type: string }>();
  const type = params.type as SectionType;
  const [popularTab, setPopularTab] = useState<"ar" | "en">("ar");

  // A large limit, not the home page's carousel cap - this page lists
  // every match rather than just a preview row.
  const sections = useMemo(() => computeHomeSections(500), []);

  const items: BookWithListing[] =
    type === "priceDropped"
      ? sections.priceDropped
      : type === "backInStock"
        ? sections.backInStock
        : type === "under3Omr"
          ? sections.under3Omr
          : popularTab === "ar"
            ? sections.popularAr
            : sections.popularEn;

  const titleKey = SECTION_TITLE_KEY[type];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <Header />

      <Link href="/" className="w-fit text-sm font-medium text-navy/70 hover:text-navy">
        {t("backLabel")}
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-navy">{titleKey ? t(titleKey) : t("sectionNotFoundTitle")}</h1>
        {type === "popular" && (
          <div className="flex gap-1 rounded-full border border-navy/15 bg-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => setPopularTab("ar")}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                popularTab === "ar" ? "bg-navy-deep text-white" : "text-navy/60"
              }`}
            >
              {t("tabArabicBooks")}
            </button>
            <button
              type="button"
              onClick={() => setPopularTab("en")}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                popularTab === "en" ? "bg-navy-deep text-white" : "text-navy/60"
              }`}
            >
              {t("tabEnglishBooks")}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-navy/70">{t("sectionNotFoundTitle")}</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {items.map(({ book, listing }) => (
            <BookTile key={book.key} book={book} listing={listing} wide />
          ))}
        </div>
      )}
    </div>
  );
}
