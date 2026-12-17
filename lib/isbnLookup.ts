// Looks up a book's title from its ISBN using free, keyless public APIs,
// for when a scanned barcode isn't in our own catalog sample. Tries Open
// Library first, then Google Books. Returns null if neither has it (or
// the network call fails), so the caller can fall back to the raw ISBN.
export async function lookupTitleByIsbn(isbn: string): Promise<string | null> {
  const openLibraryTitle = await tryOpenLibrary(isbn);
  if (openLibraryTitle) return openLibraryTitle;

  const googleBooksTitle = await tryGoogleBooks(isbn);
  if (googleBooksTitle) return googleBooksTitle;

  return null;
}

async function tryOpenLibrary(isbn: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const title = data?.[`ISBN:${isbn}`]?.title;
    return typeof title === "string" && title.length > 0 ? title : null;
  } catch {
    return null;
  }
}

async function tryGoogleBooks(isbn: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const title = data?.items?.[0]?.volumeInfo?.title;
    return typeof title === "string" && title.length > 0 ? title : null;
  } catch {
    return null;
  }
}
