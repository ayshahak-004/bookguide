"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { computeHomeSections } from "@/lib/homeSections";
import { BookTile } from "./BookTile";

function Row({ title, seeAllHref, children }: { title: string; seeAllHref: string; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-navy">{title}</h3>
        <Link href={seeAllHref} className="text-xs font-semibold text-coral hover:underline">
          {t("seeAllLabel")}
        </Link>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">{children}</div>
    </div>
  );
}

export function HomeSections() {
  const { t } = useLanguage();
  const sections = useMemo(() => computeHomeSections(), []);
  const [popularTab, setPopularTab] = useState<"ar" | "en">("ar");
  const popular = popularTab === "ar" ? sections.popularAr : sections.popularEn;

  return (
    <div className="flex flex-col gap-6">
      {sections.priceDropped.length > 0 && (
        <Row title={t("priceDroppedSection")} seeAllHref="/section/priceDropped">
          {sections.priceDropped.map(({ book, listing }) => (
            <BookTile key={book.key} book={book} listing={listing} oldPrice={listing.prev_price_omr} />
          ))}
        </Row>
      )}

      {sections.backInStock.length > 0 && (
        <Row title={t("backInStockSection")} seeAllHref="/section/backInStock">
          {sections.backInStock.map(({ book, listing }) => (
            <BookTile key={book.key} book={book} listing={listing} />
          ))}
        </Row>
      )}

      {sections.under3Omr.length > 0 && (
        <Row title={t("under3OmrSection")} seeAllHref="/section/under3Omr">
          {sections.under3Omr.map(({ book, listing }) => (
            <BookTile key={book.key} book={book} listing={listing} />
          ))}
        </Row>
      )}

      {(sections.popularAr.length > 0 || sections.popularEn.length > 0) && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy">{t("popularInOmanSection")}</h3>
            <Link href="/section/popular" className="text-xs font-semibold text-coral hover:underline">
              {t("seeAllLabel")}
            </Link>
          </div>
          <div className="flex items-center justify-end">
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
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {popular.map(({ book, listing }) => (
              <BookTile key={book.key} book={book} listing={listing} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
