"use client";

import { useMemo } from "react";
import { useLanguage } from "@/lib/i18n";
import { allBooks } from "@/lib/catalog";
import { getRelatedBooks } from "@/lib/related";
import type { Book } from "@/lib/group";
import type { Listing } from "@/lib/types";
import { BookTile } from "./BookTile";

function cheapestListing(book: Book): Listing | undefined {
  const inStock = book.listings.filter((l) => l.in_stock);
  const pool = inStock.length > 0 ? inStock : book.listings;
  return pool.length > 0 ? pool.reduce((a, b) => (a.price_omr <= b.price_omr ? a : b)) : undefined;
}

export function RelatedBooks({ book }: { book: Book }) {
  const { t } = useLanguage();
  const related = useMemo(() => getRelatedBooks(book, allBooks), [book]);

  if (related.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-bold text-navy">{t("relatedBooksTitle")}</h3>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {related.map((relatedBook) => (
          <BookTile key={relatedBook.key} book={relatedBook} listing={cheapestListing(relatedBook)} />
        ))}
      </div>
    </div>
  );
}
