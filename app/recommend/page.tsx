"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { allBooks, delivery } from "@/lib/catalog";
import { buildRows, sortRows, type Row } from "@/lib/rows";
import { categorize, detectLanguage, GENRES, type Genre } from "@/lib/categories";
import type { Book } from "@/lib/group";
import { useLanguage, type TranslationKey } from "@/lib/i18n";
import { REGIONS, loadSavedRegion, saveRegion } from "@/lib/regions";
import { RegionSelect } from "@/components/RegionSelect";
import { Header } from "@/components/Header";
import { RecommendResultCard } from "@/components/RecommendResultCard";

type GenreFilter = Genre | "any";
type LanguageFilter = "ar" | "en" | "any";

const GENRE_LABEL_KEY: Record<Genre, TranslationKey> = {
  fiction: "genreFiction",
  selfDevelopment: "genreSelfDevelopment",
  children: "genreChildren",
  religion: "genreReligion",
  history: "genreHistory",
  oman: "genreOman",
};

interface Match {
  book: Book;
  cheapestRow: Row;
}

export default function RecommendPage() {
  const { t } = useLanguage();
  const [genre, setGenre] = useState<GenreFilter>("any");
  const [language, setLanguage] = useState<LanguageFilter>("any");
  const [maxPrice, setMaxPrice] = useState("");
  const [region, setRegion] = useState(REGIONS[0].id);
  const [surpriseKey, setSurpriseKey] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadSavedRegion();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount, not derived from props/state
    if (saved) setRegion(saved);
  }, []);

  const handleRegionChange = (id: string) => {
    setRegion(id);
    saveRegion(id);
  };

  const maxPriceValue = maxPrice.trim() ? parseFloat(maxPrice) : null;

  const results = useMemo<Match[]>(() => {
    return allBooks
      .map((book): Match | null => {
        if (genre !== "any" && categorize(book) !== genre) return null;
        if (language !== "any" && detectLanguage(book.title) !== language) return null;

        const inStockRows = buildRows(book.listings, delivery, region).filter((r) => r.listing.in_stock);
        if (inStockRows.length === 0) return null;

        const withinBudget = inStockRows.filter(
          (r) => maxPriceValue === null || (r.total_omr !== null && r.total_omr <= maxPriceValue)
        );
        if (withinBudget.length === 0) return null;

        const [cheapestRow] = sortRows(withinBudget, true);
        return { book, cheapestRow };
      })
      .filter((match): match is Match => match !== null);
  }, [genre, language, region, maxPriceValue]);

  const handleSurpriseMe = () => {
    if (results.length === 0) return;
    const pick = results[Math.floor(Math.random() * results.length)];
    setSurpriseKey(pick.book.key);
  };

  const surpriseMatch = results.find((r) => r.book.key === surpriseKey);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <Header />

      <Link href="/" className="w-fit text-sm font-medium text-navy/70 hover:text-navy">
        {t("backLabel")}
      </Link>

      <h1 className="text-xl font-bold text-navy">{t("recommendPageTitle")}</h1>

      <div className="flex flex-col gap-4 rounded-2xl bg-surface/60 p-4">
        <div className="flex flex-wrap gap-4">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-semibold text-navy">{t("genreLabel")}</span>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value as GenreFilter)}
              className="rounded-xl border-2 border-navy/15 bg-surface px-3 py-2.5 text-navy focus:border-navy focus:outline-none"
            >
              <option value="any">{t("genreAny")}</option>
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {t(GENRE_LABEL_KEY[g])}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-semibold text-navy">{t("languageFilterLabel")}</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageFilter)}
              className="rounded-xl border-2 border-navy/15 bg-surface px-3 py-2.5 text-navy focus:border-navy focus:outline-none"
            >
              <option value="any">{t("languageAny")}</option>
              <option value="ar">{t("languageArabicOption")}</option>
              <option value="en">{t("languageEnglishOption")}</option>
            </select>
          </label>
        </div>

        <RegionSelect value={region} onChange={handleRegionChange} />

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-navy">{t("maxPriceLabel")}</span>
          <input
            type="number"
            min="0"
            step="0.1"
            inputMode="decimal"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t("budgetPlaceholder")}
            className="rounded-xl border-2 border-navy/15 bg-surface px-3 py-2.5 text-navy placeholder:text-ink-muted focus:border-navy focus:outline-none"
          />
        </label>

        <button
          type="button"
          onClick={handleSurpriseMe}
          disabled={results.length === 0}
          className="w-fit rounded-full bg-coral px-5 py-2.5 font-semibold text-white hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("surpriseMeButton")}
        </button>
      </div>

      {surpriseMatch && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-bold text-navy">{t("surpriseResultTitle")}</h2>
          <div className="max-w-[12rem]">
            <RecommendResultCard book={surpriseMatch.book} row={surpriseMatch.cheapestRow} highlighted />
          </div>
        </div>
      )}

      {results.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <h2 className="text-lg font-bold text-navy">{t("recommendNoMatchTitle")}</h2>
          <p className="max-w-sm text-sm text-ink-muted">{t("recommendNoMatchHint")}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-muted">
            {results.length} {t("resultsCount")}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {results.map(({ book, cheapestRow }) => (
              <RecommendResultCard key={book.key} book={book} row={cheapestRow} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
