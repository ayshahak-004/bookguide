"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getBookByKey, delivery } from "@/lib/catalog";
import { buildRows, sortRows, computeBadges } from "@/lib/rows";
import { useLanguage } from "@/lib/i18n";
import { REGIONS, loadSavedRegion, saveRegion } from "@/lib/regions";
import { RegionSelect } from "@/components/RegionSelect";
import { BookCard } from "@/components/BookCard";
import { RelatedBooks } from "@/components/RelatedBooks";
import { ShareButtons } from "@/components/ShareButtons";
import { TopBar } from "@/components/TopBar";

export default function BookDetailPage() {
  const { t } = useLanguage();
  const params = useParams<{ id: string }>();
  const key = decodeURIComponent(params.id);
  const book = getBookByKey(key);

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

  const rows = useMemo(() => {
    if (!book) return [];
    return sortRows(buildRows(book.listings, delivery, region), false);
  }, [book, region]);

  const badges = useMemo(() => computeBadges(rows, null), [rows]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <TopBar />

      <Link href="/" className="w-fit text-sm font-medium text-navy/70 hover:text-navy">
        {t("backLabel")}
      </Link>

      {!book ? (
        <p className="py-10 text-center text-navy/70">{t("bookNotFoundTitle")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-2xl bg-surface/60 p-4">
            <RegionSelect value={region} onChange={handleRegionChange} />
          </div>

          <ShareButtons title={book.title} />

          <BookCard book={book} rows={rows} badges={badges} linkToDetail={false} />

          <RelatedBooks book={book} />
        </div>
      )}
    </div>
  );
}
