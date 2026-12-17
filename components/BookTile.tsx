"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { formatOmr } from "@/lib/format";
import { bookHref } from "@/lib/catalog";
import type { Book } from "@/lib/group";
import type { Listing } from "@/lib/types";
import { WishlistButton } from "./WishlistButton";

export function BookTile({
  book,
  listing,
  oldPrice,
  wide = false,
}: {
  book: Book;
  listing?: Listing;
  oldPrice?: number;
  wide?: boolean;
}) {
  const { lang } = useLanguage();

  return (
    <div className={`relative flex flex-col gap-1.5 ${wide ? "w-full" : "w-28 flex-shrink-0"}`}>
      <Link href={bookHref(book)} className="flex flex-col gap-1.5">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-cream shadow-sm">
          {book.image_url && (
            <Image src={book.image_url} alt={book.title} fill unoptimized className="object-contain" />
          )}
        </div>
        <p className="line-clamp-2 text-xs font-semibold text-navy">{book.title}</p>
        {listing && (
          <p className="text-xs text-ink-muted">
            {oldPrice !== undefined && (
              <span className="me-1 text-ink-muted line-through">{formatOmr(oldPrice, lang)}</span>
            )}
            {formatOmr(listing.price_omr, lang)}
          </p>
        )}
      </Link>
      <div className="absolute end-0.5 top-0.5 rounded-full bg-white/80 dark:bg-navy-deep/80">
        <WishlistButton bookKey={book.key} />
      </div>
    </div>
  );
}
