import { normalizeArabic } from "./arabic";
import { categorize, cheapestPrice, isInStock } from "./categories";
import type { Book } from "./group";

const MAX_RELATED = 6;

// Same author OR same (keyword-derived) category as the given book, in
// stock first, then cheapest - excludes the book itself. A book with no
// category match (see lib/categories.ts) can still show up here through
// the "same author" path even though it never appears under a specific
// genre on the recommend page.
export function getRelatedBooks(book: Book, allBooks: Book[]): Book[] {
  const normalizedAuthor = book.author ? normalizeArabic(book.author) : null;
  const genre = categorize(book);

  const candidates = allBooks.filter((candidate) => {
    if (candidate.key === book.key) return false;
    const sameAuthor =
      normalizedAuthor !== null &&
      candidate.author !== undefined &&
      normalizeArabic(candidate.author) === normalizedAuthor;
    const sameGenre = genre !== undefined && categorize(candidate) === genre;
    return sameAuthor || sameGenre;
  });

  return candidates
    .map((candidate) => ({
      candidate,
      inStock: isInStock(candidate),
      price: cheapestPrice(candidate, true),
    }))
    .sort((a, b) => {
      if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
      return a.price - b.price;
    })
    .slice(0, MAX_RELATED)
    .map((x) => x.candidate);
}
