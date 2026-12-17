import { allBooks } from "./catalog";
import type { Book } from "./group";
import type { Listing } from "./types";
import { DEMO_TITLES_AR, DEMO_TITLES_EN } from "./demoTitles";
import { tokenize, scoreMatch } from "../scripts/lib/match-title";

export interface BookWithListing {
  book: Book;
  listing: Listing;
}

const MAX_PER_SECTION = 12;

function firstMatchPerBook(predicate: (listing: Listing) => boolean): BookWithListing[] {
  const out: BookWithListing[] = [];
  for (const book of allBooks) {
    const listing = book.listings.find(predicate);
    if (listing) out.push({ book, listing });
    if (out.length >= MAX_PER_SECTION) break;
  }
  return out;
}

function cheapestInStock(book: Book): Listing | undefined {
  return book.listings
    .filter((l) => l.in_stock)
    .sort((a, b) => a.price_omr - b.price_omr)[0];
}

function matchDemoTitles(titles: string[]): BookWithListing[] {
  const matched: BookWithListing[] = [];
  for (const title of titles) {
    const titleTokens = tokenize(title);
    const book = allBooks.find((b) => scoreMatch(titleTokens, tokenize(b.title)) >= 0.999);
    const listing = book && (cheapestInStock(book) ?? book.listings[0]);
    if (book && listing) matched.push({ book, listing });
  }
  return matched;
}

export function computeHomeSections() {
  const priceDropped = firstMatchPerBook(
    (l) => l.in_stock && l.prev_price_omr !== undefined && l.prev_price_omr > l.price_omr
  );

  const backInStock = firstMatchPerBook((l) => l.in_stock && l.prev_in_stock === false);

  const under3Omr: BookWithListing[] = [];
  for (const book of allBooks) {
    const listing = cheapestInStock(book);
    if (listing && listing.price_omr < 3) under3Omr.push({ book, listing });
    if (under3Omr.length >= MAX_PER_SECTION) break;
  }

  return {
    priceDropped,
    backInStock,
    under3Omr,
    popularAr: matchDemoTitles(DEMO_TITLES_AR),
    popularEn: matchDemoTitles(DEMO_TITLES_EN),
  };
}
