export type StoreId = "thawaqa" | "unibook" | "phenuq" | "rawazin";

export interface Listing {
  store: StoreId;
  title: string;
  author?: string;
  isbn?: string;
  price_omr: number;
  in_stock: boolean;
  stock_count?: number;
  url: string;
  image_url?: string;
  scraped_at: string;
  prev_price_omr?: number;
  prev_in_stock?: boolean;
}

export interface StoreDelivery {
  fee_type: "flat" | "by_region";
  flat_fee_omr?: number;
  fees_by_region?: Record<string, number | "TODO">;
  free_over_omr: number | null | "TODO";
  // null = the store doesn't publish a delivery-time estimate - never shown
  // as a placeholder, the whole line is hidden instead (see StoreRow / stores page).
  estimated_days: string | null;
}

export type DeliveryData = Record<StoreId, StoreDelivery>;
