"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { formatOmr } from "@/lib/format";
import { bookHref } from "@/lib/catalog";
import type { Book } from "@/lib/group";
import type { Listing } from "@/lib/types";

export function BookTile({
  book,
  listing,
  oldPrice,
}: {
  book: Book;
  listing?: Listing;
  oldPrice?: number;
}) {
  const { lang } = useLanguage();

  return (
    <Link href={bookHref(book)} className="flex w-28 flex-shrink-0 flex-col gap-1.5">
      <div className="relative aspect-[2/3] w-28 overflow-hidden rounded-lg bg-cream shadow-sm">
        {book.image_url && (
          <Image src={book.image_url} alt={book.title} fill unoptimized className="object-contain" />
        )}
      </div>
      <p className="line-clamp-2 text-xs font-semibold text-navy">{book.title}</p>
      {listing && (
        <p className="text-xs text-neutral-600">
          {oldPrice !== undefined && (
            <span className="me-1 text-neutral-400 line-through">{formatOmr(oldPrice, lang)}</span>
          )}
          {formatOmr(listing.price_omr, lang)}
        </p>
      )}
    </Link>
  );
}
