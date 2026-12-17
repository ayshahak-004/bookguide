"use client";

import Image from "next/image";
import Link from "next/link";
import type { Badges, Row } from "@/lib/rows";
import type { Book } from "@/lib/group";
import { bookHref } from "@/lib/catalog";
import { StoreRow } from "./StoreRow";
import { WishlistButton } from "./WishlistButton";

export function BookCard({
  book,
  rows,
  badges,
  linkToDetail = true,
  extraTags = [],
}: {
  book: Book;
  rows: Row[];
  badges: Badges;
  linkToDetail?: boolean;
  extraTags?: string[];
}) {
  const href = bookHref(book);

  return (
    <section className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm">
      {book.image_url && (
        <div className="relative aspect-[2/3] w-20 flex-shrink-0 self-start overflow-hidden rounded-lg bg-cream sm:w-28">
          {linkToDetail ? (
            <Link href={href}>
              <Image src={book.image_url} alt={book.title} fill unoptimized className="object-contain" />
            </Link>
          ) : (
            <Image src={book.image_url} alt={book.title} fill unoptimized className="object-contain" />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          {linkToDetail ? (
            <Link href={href} className="min-w-0">
              <h2 className="text-lg font-bold text-navy hover:underline">{book.title}</h2>
            </Link>
          ) : (
            <h2 className="text-lg font-bold text-navy">{book.title}</h2>
          )}
          <WishlistButton bookKey={book.key} />
        </div>
        {book.author && <p className="text-sm text-neutral-600">{book.author}</p>}
        {extraTags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {extraTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-coral/15 px-2 py-0.5 text-xs font-semibold text-coral"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-2 divide-y divide-navy/10">
          {rows.map((row) => (
            <StoreRow key={`${row.listing.store}:${row.listing.url}`} row={row} badges={badges} />
          ))}
        </div>
      </div>
    </section>
  );
}
