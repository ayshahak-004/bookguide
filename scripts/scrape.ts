import { writeFile, mkdir, readFile, access } from "fs/promises";
import path from "path";
import { scrapeShopify } from "./scrape-shopify";
import { scrapeZid } from "./scrape-zid";
import type { Listing } from "../lib/types";

const STORES: Array<{ run: () => Promise<Listing[]>; label: string }> = [
  { label: "thawaqa", run: () => scrapeShopify("thawaqa", "https://thawaqa.com") },
  { label: "unibook", run: () => scrapeZid("unibook", "https://unibookom.com") },
  { label: "phenuq", run: () => scrapeZid("phenuq", "https://phenuqstore.com") },
  { label: "rawazin", run: () => scrapeZid("rawazin", "https://rawazin.om") },
];

// Snapshots the catalog as it stood before this run, so a later step
// (add-price-history.ts) can diff the fresh scrape against it. A no-op the
// very first time, when there's nothing yet to archive.
async function archivePreviousCatalog(catalogPath: string, historyDir: string) {
  try {
    await access(catalogPath);
  } catch {
    return;
  }
  const current = await readFile(catalogPath, "utf-8");
  await mkdir(historyDir, { recursive: true });
  const dateStr = new Date().toISOString().slice(0, 10);
  const historyPath = path.join(historyDir, `catalog-${dateStr}.json`);
  await writeFile(historyPath, current, "utf-8");
  console.log(`Archived previous catalog to ${historyPath}`);
}

async function main() {
  const dataDir = path.join(__dirname, "..", "data");
  const catalogPath = path.join(dataDir, "catalog.json");
  const historyDir = path.join(dataDir, "history");

  await archivePreviousCatalog(catalogPath, historyDir);

  const catalog: Listing[] = [];

  for (const store of STORES) {
    try {
      const listings = await store.run();
      catalog.push(...listings);
    } catch (err) {
      console.error(`[${store.label}] failed, skipping: ${(err as Error).message}`);
    }
  }

  await mkdir(dataDir, { recursive: true });
  await writeFile(catalogPath, JSON.stringify(catalog, null, 2), "utf-8");

  console.log(`\nWrote ${catalog.length} listings to ${catalogPath}`);
}

main();
