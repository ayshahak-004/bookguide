import { politeFetchJson, politeFetchText } from "./lib/http";
import type { Listing, StoreId } from "../lib/types";

interface ShopifyVariant {
  price: string;
  available: boolean;
  sku: string | null;
}

interface ShopifyProduct {
  title: string;
  handle: string;
  variants: ShopifyVariant[];
  images: { src: string }[];
}

interface ShopifyProductsResponse {
  products: ShopifyProduct[];
}

const PAGE_LIMIT = 250;
const MAX_PRODUCTS = 80;

// /products.json carries no per-item currency field - it's implicitly the
// shop's base currency. Checked once per scrape (not per product) against
// the homepage's embedded shop settings, which are server-rendered and
// unaffected by a visitor's geolocation-driven *display* currency.
async function verifyShopifyCurrency(store: StoreId, baseUrl: string): Promise<void> {
  const html = await politeFetchText(baseUrl);
  if (!html) {
    throw new Error("could not fetch homepage to verify store currency");
  }
  const match = html.match(/"currencyCode":"([A-Z]{3})"/) ?? html.match(/"currency":"([A-Z]{3})"/);
  const currency = match?.[1];
  if (currency !== "OMR") {
    throw new Error(`store currency is "${currency ?? "unknown"}", expected OMR`);
  }
  console.log(`[${store}] verified store currency: OMR`);
}

export async function scrapeShopify(
  store: StoreId,
  baseUrl: string,
  maxProducts: number = MAX_PRODUCTS
): Promise<Listing[]> {
  await verifyShopifyCurrency(store, baseUrl);

  const listings: Listing[] = [];
  const scrapedAt = new Date().toISOString();

  for (let page = 1; listings.length < maxProducts; page++) {
    const url = `${baseUrl}/products.json?limit=${PAGE_LIMIT}&page=${page}`;
    console.log(`[${store}] fetching page ${page}`);
    const data = await politeFetchJson<ShopifyProductsResponse>(url);
    if (!data || data.products.length === 0) break;

    for (const product of data.products) {
      const variant = product.variants[0];
      if (!variant) continue;

      listings.push({
        store,
        title: product.title,
        isbn: variant.sku && /^\d{10,13}$/.test(variant.sku) ? variant.sku : undefined,
        price_omr: parseFloat(variant.price),
        in_stock: variant.available,
        url: `${baseUrl}/products/${product.handle}`,
        image_url: product.images[0]?.src,
        scraped_at: scrapedAt,
      });

      if (listings.length >= maxProducts) break;
    }

    if (data.products.length < PAGE_LIMIT) break;
  }

  console.log(`[${store}] collected ${listings.length} listings`);
  return listings;
}
