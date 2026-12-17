import { readFile, writeFile, readdir } from "fs/promises";
import path from "path";
import type { Listing } from "../lib/types";

// Run after the full refresh pipeline (scrape -> scrape-targeted ->
// trim-thawaqa) to decorate the final catalog.json with prev_price_omr /
// prev_in_stock, diffed against the snapshot scrape.ts archived to
// data/history/ at the start of this run.
async function main() {
  const dataDir = path.join(__dirname, "..", "data");
  const catalogPath = path.join(dataDir, "catalog.json");
  const historyDir = path.join(dataDir, "history");

  const historyFiles = (await readdir(historyDir)).filter((f) => f.startsWith("catalog-")).sort();
  const latest = historyFiles[historyFiles.length - 1];
  if (!latest) {
    console.log("No history snapshot found - nothing to diff against (first run).");
    return;
  }

  const previous: Listing[] = JSON.parse(await readFile(path.join(historyDir, latest), "utf-8"));
  const prevByKey = new Map(previous.map((l) => [`${l.store}|${l.url}`, l]));

  const current: Listing[] = JSON.parse(await readFile(catalogPath, "utf-8"));

  let priceChanged = 0;
  let wentInStock = 0;
  let wentOutOfStock = 0;
  let newListings = 0;

  const decorated = current.map((listing) => {
    const prev = prevByKey.get(`${listing.store}|${listing.url}`);
    if (!prev) {
      newListings++;
      return listing;
    }
    if (prev.price_omr !== listing.price_omr) priceChanged++;
    if (!prev.in_stock && listing.in_stock) wentInStock++;
    if (prev.in_stock && !listing.in_stock) wentOutOfStock++;
    return { ...listing, prev_price_omr: prev.price_omr, prev_in_stock: prev.in_stock };
  });

  await writeFile(catalogPath, JSON.stringify(decorated, null, 2), "utf-8");

  console.log(`Diffed against ${latest} (${previous.length} listings).`);
  console.log(`  price changed:    ${priceChanged}`);
  console.log(`  back in stock:    ${wentInStock}`);
  console.log(`  went out of stock: ${wentOutOfStock}`);
  console.log(`  new listings:     ${newListings}`);
}

main();
