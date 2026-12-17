"use client";

import Image from "next/image";
import Link from "next/link";
import type { Badges, Row } from "@/lib/rows";
import type { Book } from "@/lib/group";
import { bookHref } from "@/lib/catalog";
import { StoreRow } from "./StoreRow";

export function BookCard({
  book,
  rows,
  badges,
  linkToDetail = true,
}: {
  book: Book;
  rows: Row[];
  badges: Badges;
  linkToDetail?: boolean;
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
        {linkToDetail ? (
          <Link href={href}>
            <h2 className="text-lg font-bold text-navy hover:underline">{book.title}</h2>
          </Link>
        ) : (
          <h2 className="text-lg font-bold text-navy">{book.title}</h2>
        )}
        {book.author && <p className="text-sm text-neutral-600">{book.author}</p>}

        <div className="mt-2 divide-y divide-navy/10">
          {rows.map((row) => (
            <StoreRow key={`${row.listing.store}:${row.listing.url}`} row={row} badges={badges} />
          ))}
        </div>
      </div>
    </section>
  );
}
