import type { StoreId } from "./types";

export const STORE_NAMES: Record<StoreId, { ar: string; en: string }> = {
  thawaqa: { ar: "ذواقة", en: "Thawaqa" },
  unibook: { ar: "مكتبة الجامعة", en: "Unibook" },
  phenuq: { ar: "فينيق", en: "Phenuq" },
  rawazin: { ar: "روازن", en: "Rawazin" },
};

// A distinct accent color per store, used as a background behind its logo
// (and as a fallback initial-letter tile if a logo image ever fails to load).
export const STORE_COLORS: Record<StoreId, string> = {
  thawaqa: "#1e2a4a",
  unibook: "#e2654f",
  phenuq: "#2f8f5b",
  rawazin: "#b98f3a",
};

// Per-logo CSS filter classes, to even out contrast and visual weight across
// four very different source assets so all four read clearly on the white
// logo tile in both light and dark mode. Thawaqa's mark is light grey on a
// transparent background - fine on their own dark site header, but too
// faint against this app's white tile - so it's forced to solid black
// (brightness-0). The other three are already dark/colored enough as-is.
export const STORE_LOGO_FILTER: Record<StoreId, string> = {
  thawaqa: "brightness-0",
  unibook: "",
  phenuq: "",
  rawazin: "",
};

// Each store's own published commercial address (footer / contact section
// on their site), not a guess - Phenuq in particular is not in Muscat like
// the other three.
export const STORE_CITIES: Record<StoreId, { ar: string; en: string }> = {
  thawaqa: { ar: "مسقط", en: "Muscat" },
  unibook: { ar: "مسقط", en: "Muscat" },
  phenuq: { ar: "صور", en: "Sur" },
  rawazin: { ar: "مسقط", en: "Muscat" },
};

export const STORE_HOMEPAGES: Record<StoreId, string> = {
  thawaqa: "https://thawaqa.com",
  unibook: "https://unibookom.com",
  phenuq: "https://phenuqstore.com",
  rawazin: "https://rawazin.om",
};

// Self-hosted copies of each store's logo, in public/logos/ - downloaded
// once rather than hotlinked, so a store changing or removing the file on
// its own server can't break our site (this is exactly what happened to the
// old hotlinked Unibook URL: it started 404ing and showed a broken-image
// icon in its place). Shopify theme asset for Thawaqa; Zid's Organization
// JSON-LD asset for the other three.
export const STORE_LOGOS: Record<StoreId, string> = {
  thawaqa: "/logos/thawaqa.png",
  unibook: "/logos/unibook.png",
  phenuq: "/logos/phenuq.png",
  // Rawazin's only hosted copy is a flat JPEG with a baked-in white square
  // (JPEG has no alpha channel, so no transparent version can exist) -
  // mix-blend-mode: multiply (applied in the component) drops white pixels
  // out against the page background, same as if it were transparent.
  rawazin: "/logos/rawazin.jpeg",
};

// Each store's own search-results URL, verified by hand against the live
// site (not guessed from the platform alone): Thawaqa is Shopify, whose
// built-in search always lives at /search?q=. Unibook, Phenuq and Rawazin
// all run Zid, but Rawazin's storefront theme reads a different query
// param (?search=) than Unibook's and Phenuq's (?q=) - confirmed by
// submitting a real search on each site and reading back the resulting URL,
// not assumed from the shared platform.
const STORE_SEARCH_URL_BASE: Record<StoreId, string> = {
  thawaqa: "https://thawaqa.com/search?q=",
  unibook: "https://unibookom.com/products?q=",
  phenuq: "https://phenuqstore.com/products?q=",
  rawazin: "https://rawazin.om/products?search=",
};

export function storeSearchUrl(store: StoreId, query: string): string {
  return STORE_SEARCH_URL_BASE[store] + encodeURIComponent(query);
}
