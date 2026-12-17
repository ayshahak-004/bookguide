import type { Book } from "./group";
import type { DeliveryData, Listing, StoreId } from "./types";
import { quoteDelivery } from "./delivery";

const ALL_STORES: StoreId[] = ["thawaqa", "unibook", "phenuq", "rawazin"];

export interface StorePlanItem {
  book: Book;
  listing: Listing;
}

export interface StorePlan {
  store: StoreId;
  items: StorePlanItem[];
  subtotal_omr: number;
  delivery_fee_omr: number | null;
  free_shipping: boolean;
}

export interface BuyPlan {
  stores: StorePlan[];
  total_omr: number | null; // null if any store's delivery fee is unknown
}

export interface BuyPlanResult {
  best: BuyPlan | null;
  worst: BuyPlan | null;
  savings_omr: number | null;
  unavailable: Book[];
}

function buildStorePlan(
  store: StoreId,
  items: StorePlanItem[],
  delivery: DeliveryData,
  region: string
): StorePlan {
  const subtotal_omr = items.reduce((sum, i) => sum + i.listing.price_omr, 0);
  const quote = quoteDelivery(delivery[store], region, subtotal_omr);
  return {
    store,
    items,
    subtotal_omr,
    delivery_fee_omr: quote.fee_omr,
    free_shipping: quote.free_shipping_applied,
  };
}

function planTotal(plan: BuyPlan): number | null {
  let total = 0;
  for (const storePlan of plan.stores) {
    if (storePlan.delivery_fee_omr === null) return null;
    total += storePlan.subtotal_omr + storePlan.delivery_fee_omr;
  }
  return total;
}

function groupByStore(
  items: { book: Book; listing: Listing }[],
  delivery: DeliveryData,
  region: string
): BuyPlan {
  const byStore = new Map<StoreId, StorePlanItem[]>();
  for (const { book, listing } of items) {
    const list = byStore.get(listing.store) ?? [];
    list.push({ book, listing });
    byStore.set(listing.store, list);
  }
  const stores = [...byStore.entries()].map(([store, storeItems]) =>
    buildStorePlan(store, storeItems, delivery, region)
  );
  const plan: BuyPlan = { stores, total_omr: null };
  plan.total_omr = planTotal(plan);
  return plan;
}

// Computes the cheapest way to buy every in-stock book on a list: either
// from one store (if any single store carries all of them), or split
// across stores (cheapest in-stock listing per book, one delivery fee per
// store actually used). Also computes a worst-case baseline (most
// expensive feasible single store, vs. a "worst split" picking the
// priciest in-stock listing per book) so a savings figure can be shown.
export function computeBuyPlans(
  books: Book[],
  delivery: DeliveryData,
  region: string
): BuyPlanResult {
  const unavailable: Book[] = [];
  const available: { book: Book; inStock: Listing[] }[] = [];

  for (const book of books) {
    const inStock = book.listings.filter((l) => l.in_stock);
    if (inStock.length === 0) unavailable.push(book);
    else available.push({ book, inStock });
  }

  if (available.length === 0) {
    return { best: null, worst: null, savings_omr: null, unavailable };
  }

  const singleStorePlans: BuyPlan[] = [];
  for (const store of ALL_STORES) {
    const items: StorePlanItem[] = [];
    let feasible = true;
    for (const { book, inStock } of available) {
      const listing = inStock.find((l) => l.store === store);
      if (!listing) {
        feasible = false;
        break;
      }
      items.push({ book, listing });
    }
    if (feasible) singleStorePlans.push(groupByStore(items, delivery, region));
  }

  const cheapestItems = available.map(({ book, inStock }) => ({
    book,
    listing: [...inStock].sort((a, b) => a.price_omr - b.price_omr)[0],
  }));
  const splitPlan = groupByStore(cheapestItems, delivery, region);

  const priciestItems = available.map(({ book, inStock }) => ({
    book,
    listing: [...inStock].sort((a, b) => b.price_omr - a.price_omr)[0],
  }));
  const worstSplitPlan = groupByStore(priciestItems, delivery, region);

  const bestCandidates = [...singleStorePlans, splitPlan].filter(
    (p): p is BuyPlan & { total_omr: number } => p.total_omr !== null
  );
  const best = bestCandidates.reduce<BuyPlan | null>(
    (b, p) => (!b || p.total_omr < (b.total_omr as number) ? p : b),
    null
  );

  const worstCandidates = [...singleStorePlans, worstSplitPlan].filter(
    (p): p is BuyPlan & { total_omr: number } => p.total_omr !== null
  );
  const worst = worstCandidates.reduce<BuyPlan | null>(
    (w, p) => (!w || p.total_omr > (w.total_omr as number) ? p : w),
    null
  );

  const savings_omr =
    best?.total_omr !== null && best?.total_omr !== undefined && worst?.total_omr !== null && worst?.total_omr !== undefined
      ? worst.total_omr - best.total_omr
      : null;

  return { best, worst, savings_omr, unavailable };
}
