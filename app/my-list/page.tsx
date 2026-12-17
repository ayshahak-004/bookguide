"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";
import { getBookByKey, delivery } from "@/lib/catalog";
import { buildRows, sortRows, computeBadges } from "@/lib/rows";
import { useLanguage } from "@/lib/i18n";
import { REGIONS, loadSavedRegion, saveRegion } from "@/lib/regions";
import { RegionSelect } from "@/components/RegionSelect";
import { BookCard } from "@/components/BookCard";
import { Header } from "@/components/Header";
import { BestBuyPlan } from "@/components/BestBuyPlan";
import { computeBuyPlans } from "@/lib/bestPlan";
import type { Book } from "@/lib/group";

export default function MyListPage() {
  const { t } = useLanguage();
  const { keys } = useWishlist();
  const [region, setRegion] = useState(REGIONS[0].id);

  useEffect(() => {
    const saved = loadSavedRegion();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from localStorage after mount, not derived from props/state
    if (saved) setRegion(saved);
  }, []);

  const handleRegionChange = (id: string) => {
    setRegion(id);
    saveRegion(id);
  };

  const books = useMemo(
    () => keys.map(getBookByKey).filter((b): b is Book => b !== undefined),
    [keys]
  );

  const buyPlan = useMemo(() => computeBuyPlans(books, delivery, region), [books, region]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <Header />

      <Link href="/" className="w-fit text-sm font-medium text-navy/70 hover:text-navy">
        {t("backLabel")}
      </Link>

      <h1 className="text-xl font-bold text-navy">{t("myListTitle")}</h1>

      {books.length === 0 ? (
        <p className="py-10 text-center text-navy/70">{t("myListEmpty")}</p>
      ) : (
        <>
          <div className="flex flex-col gap-4 rounded-2xl bg-surface/60 p-4">
            <RegionSelect value={region} onChange={handleRegionChange} />
          </div>

          <BestBuyPlan result={buyPlan} />

          <div className="flex flex-col gap-5">
            {books.map((book) => {
              const rows = sortRows(buildRows(book.listings, delivery, region), false);
              const badges = computeBadges(rows, null);
              const tags: string[] = [];
              if (
                book.listings.some(
                  (l) => l.in_stock && l.prev_price_omr !== undefined && l.prev_price_omr > l.price_omr
                )
              ) {
                tags.push(t("priceDroppedSection"));
              }
              if (book.listings.some((l) => l.in_stock && l.prev_in_stock === false)) {
                tags.push(t("backInStockSection"));
              }
              return (
                <BookCard key={book.key} book={book} rows={rows} badges={badges} extraTags={tags} />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
