import catalogData from "@/data/catalog.json";
import deliveryData from "@/data/delivery.json";
import { groupListings, type Book } from "./group";
import { createSearchIndex } from "./search";
import type { DeliveryData, Listing } from "./types";

// Single shared load of catalog.json/delivery.json so every page/component
// reuses the same grouped books + search index instead of re-grouping.
export const allListings = catalogData as Listing[];
export const allBooks: Book[] = groupListings(allListings);
export const fuse = createSearchIndex(allBooks);
export const delivery = deliveryData as DeliveryData;

export const lastUpdated = new Date(
  Math.max(...allListings.map((l) => new Date(l.scraped_at).getTime()))
);

const booksByKey = new Map(allBooks.map((b) => [b.key, b]));

export function getBookByKey(key: string): Book | undefined {
  return booksByKey.get(key);
}

const allIsbns = new Set(allListings.filter((l) => l.isbn).map((l) => l.isbn));

export function isIsbnInCatalog(isbn: string): boolean {
  return allIsbns.has(isbn);
}

export function bookHref(book: Pick<Book, "key">): string {
  return `/book/${encodeURIComponent(book.key)}`;
}
