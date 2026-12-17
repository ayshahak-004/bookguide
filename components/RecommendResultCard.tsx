"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { formatOmr } from "@/lib/format";
import { bookHref } from "@/lib/catalog";
import { STORE_NAMES } from "@/lib/stores";
import type { Book } from "@/lib/group";
import type { Row } from "@/lib/rows";
import { WishlistButton } from "./WishlistButton";

export function RecommendResultCard({
  book,
  row,
  highlighted = false,
}: {
  book: Book;
  row: Row;
  highlighted?: boolean;
}) {
  const { t, lang } = useLanguage();

  return (
    <div
      className={`relative flex flex-col gap-2 rounded-2xl bg-surface p-3 shadow-sm transition-shadow hover:shadow-md ${
        highlighted ? "ring-2 ring-coral" : ""
      }`}
    >
      <Link href={bookHref(book)} className="flex flex-col gap-2">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-cream">
          {book.image_url && (
            <Image src={book.image_url} alt={book.title} fill unoptimized className="object-contain" />
          )}
        </div>
        <h3 className="line-clamp-2 text-sm font-bold text-navy">{book.title}</h3>
        <p className="text-xs text-ink-muted">
          {t("cheapestAtLabel")} {STORE_NAMES[row.listing.store][lang]}
        </p>
        {row.total_omr !== null && (
          <p className="text-sm font-semibold text-navy">
            {t("totalLabel")}: {formatOmr(row.total_omr, lang)}
          </p>
        )}
      </Link>
      <div className="absolute end-2 top-2 rounded-full bg-white/80 dark:bg-navy-deep/80">
        <WishlistButton bookKey={book.key} />
      </div>
    </div>
  );
}
