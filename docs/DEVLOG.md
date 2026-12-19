# Development Log

Dated entries for notable problems hit while building this project, their
cause, the fix, and how the fix was checked.

## 2026-12-17 (made every feature reachable from the home page + fixed the store logos)

### Navigation: every page now shares one header, plus a "What you can do" row

Every page before this had its own header: `TopBar` on most pages, a
separate, sparser nav row baked into `HomeHeader` just for the home
page's pre-search view - so Recommend, About, My List and the
theme/language toggles were inconsistent across pages, and nothing
pointed a first-time visitor at Recommend, My List, or the home-page
sections at all.
**Fix:** replaced `TopBar` with one `components/Header.tsx`, rendered
unconditionally at the top of every page (home included, in both its
pre-search and post-search states). It lists Home, Recommend, Stores,
About and My List (with its existing count badge) plus the theme and
language toggles, all in one row from the `sm` breakpoint up; below
`sm` all of it collapses behind a hamburger button that opens the same
links as a stacked panel. `HomeHeader` (home page component) now holds
only the big hero title/subtitle/last-updated text - its old nav row
was deleted since `Header` covers that globally.
Added `components/WhatYouCanDo.tsx`, a grid of 7 icon feature-cards on
the home page (search, Recommend, My List's buy plan, and the three
home sections plus Stores), each linking straight to that feature.
New: `app/section/[type]/page.tsx` - a "See all" destination for the
Price dropped / Back in stock / Under 3 OMR / Popular in Oman sections,
reusing `computeHomeSections()` with a much higher limit than the home
page's carousel cap so it lists every match, not just the preview row.
`BookTile` (used by the home sections, "You may also like", and now
the section pages) and `RecommendResultCard` gained a `WishlistButton`
overlay on the cover, so the heart now appears on every book card in
the app, not just `BookCard` - that was the one place it existed
before.

### Store logos: self-hosted, and Unibook's was actually just a dead link

**Unibook's logo was broken** (showing the alt-text/broken-image icon)
because its hotlinked URL (`media.zid.store/.../e5c0cf34-....png`) now
404s - the file simply isn't there anymore on Zid's side. Re-fetching
Unibook's current homepage found the same logo at a new path on the
same store (`.../f6ab8e79-....png`), confirming it's a stale URL, not a
genuinely different asset. Downloading and inspecting it also showed
it is a normal full-colour logo on an opaque white background, not
white-on-transparent artwork as it first appeared - that impression
came from the broken-image placeholder itself, not the real file.
**Fix, for all four stores:** download each logo once into
`public/logos/` and serve it locally (`lib/stores.ts`'s `STORE_LOGOS`
now points at local paths) instead of hotlinking the stores' own
servers, so a store changing or deleting a file can't break this site
again. Thawaqa's logo (confirmed still light-grey-on-transparent, and
genuinely too faint against a white tile) gets a `brightness-0` CSS
filter to render solid black; Unibook, Phenuq and Rawazin need no
filter now that they're not hotlinked and not actually white. Replaced
the old `STORE_LOGO_IS_WHITE` boolean map with a `STORE_LOGO_FILTER`
map of per-store filter classes for this. Both logo-rendering spots
(the home page's "Participating Bookstores" row and the `/stores` page)
now use a fixed-size tile with `next/image fill` + `object-contain`,
so all four are the same size and centered regardless of each source
file's own aspect ratio (Thawaqa and Unibook are wide, Phenuq and
Rawazin are closer to square).

**Verified:** `npm run build`/`npm run lint` pass. In the browser (light
and dark mode, Arabic RTL and English LTR): `Header` renders
identically on every page; all four logos show clearly on their tile
in both themes; a heart toggled on a "See all" page card, a Recommend
result card, and the My List nav badge all stay in sync; no console
errors. The mobile hamburger behavior was verified by code review
(the same `hidden sm:flex` / `sm:hidden` Tailwind pattern already
proven elsewhere in this project) rather than a live narrow-viewport
screenshot - this session's browser-automation tooling could not be
resized below its current width to capture one directly.

## 2026-12-17 (added Recommend a book + You may also like)

### New: /recommend page and a "You may also like" section on book pages

**Genre categorization - the main design decision:** neither store's
scraper captures any category/collection data today (checked
`data/catalog.json` - no listing has anything like a `product_type` or
collection field; Shopify's `/products.json` does expose `product_type`
and `tags`, Zid's scraped JSON-LD doesn't expose a category at all), so
there was nothing to prefer over keyword rules for the existing 460
listings. `lib/categories.ts` runs simple Arabic/English keyword lists
against each book's (normalized) title and author, in a fixed priority
order (oman, religion, children, history, selfDevelopment, fiction),
and leaves a book uncategorized rather than guessing if nothing
matches - it still shows up under "any genre" search, just not under a
specific one. The function is written so a future `category_hint` field
on `Listing` (if a scraper is ever updated to capture one) would be
checked first with no other change needed - see the comment at the top
of the file for the reasoning spelled out in full.
**New files:** `lib/categories.ts` (`categorize()`, `detectLanguage()`,
stock/price helpers), `lib/related.ts` (`getRelatedBooks()` - same
author or same category, in stock first then cheapest, capped at 6),
`app/recommend/page.tsx`, `components/RecommendResultCard.tsx`,
`components/RelatedBooks.tsx`. Nothing in `lib/rows.ts`, `lib/search.ts`
or `lib/delivery.ts` was touched - the recommend page's price/total and
the home page's search/comparison/badges both call the same
`buildRows`/`sortRows`/`computeBadges` as before.
**Caught during testing:** the religion keyword list originally
included the bare word "صوفي" (Sufi), which also happens to be how the
name "Sophie" is written in Arabic - it was matching "عالم صوفي"
(the Arabic edition of *Sophie's World*) as a religious book. Narrowed
to "التصوف"/"تصوف" (unambiguously "Sufism" as a noun) and re-verified
the false match was gone.
**Verified:** `npm run build`/`npm run lint` pass. In the browser:
genre filter narrows results correctly (all 302 books down to 3 for
"Religion", all genuinely religious titles after the Sophie fix);
"Surprise me" highlights one random match with a coral ring and
disables itself at zero results; an unreasonably low max price shows
the "no matching books" message with the loosen-filters hint; a
religion-genre book's detail page shows 5 related books; language
switch, dark mode and RTL all render correctly on both new surfaces;
confirmed via a normal title search afterward that the existing
search/comparison/"Cheapest total" badge behavior is unchanged.

## 2026-12-17 (removed the Scan ISBN feature)

### Removed the barcode scanner entirely after three straight fixes didn't hold

**Why:** the Scan ISBN feature (camera + "take a photo" + html5-qrcode)
went through three bug-fix rounds in a row - a square scan box, then an
iOS-specific rebuild with a photo-capture fallback and title lookup,
then a fix for regressions the previous fix itself introduced - and the
user was still hitting camera/detection problems live. Each fix could
only be verified in this environment against a synthetically generated
barcode image, never a real phone camera or a real iOS Safari build,
which is exactly where every one of these failures actually surfaced.
Given that gap, continuing to patch it blind wasn't a good use of
effort for a university mini-project prototype - ISBN search by typing
the number was already fully working and didn't depend on any of this.
**Removed:** `components/ScanIsbnButton.tsx`, `lib/isbnLookup.ts`, the
`isIsbnInCatalog()` helper in `lib/catalog.ts`, the `BarcodeIcon` in
`components/icons.tsx`, every `scanIsbn*` string in `lib/i18n.tsx`, the
button's place in `app/page.tsx`'s search row (now just the plain full-
width search bar), and the `html5-qrcode` dependency
(`npm uninstall html5-qrcode`).
**Kept:** ISBN lookup itself - typing an ISBN into the normal search
box already matched it via the existing Fuse search over each listing's
`isbn` field, with no dependency on the scanner code at all.
**Verified:** `npm run build`/`npm run lint` pass; confirmed in the
browser that the search bar now renders full-width with no scan button,
and that typing ISBN `9789933354107` directly into it still finds the
matching book, exactly as before.

## 2026-12-17 (third bug report: the previous fix made the camera worse)

### Scan ISBN: camera access regressed, and "Take a photo" silently failed

**Problem (reported after the previous iPhone fix deployed):** the live
camera stopped opening at all (a regression - it had at least opened
before), and tapping "Take a photo" produced no result.
**Cause 1 - live camera:** the new `{ width: {ideal: 1280}, height:
{ideal: 720} }` resolution request, retried on failure with a second
`.start()` call on the *same* `Html5Qrcode` instance. Reproduced locally:
the retry threw `Cannot transition to a new state, already under
transition` from the library's internal state manager - calling
`.start()` twice on one instance back-to-back isn't a flow this library
handles reliably, regardless of what the actual constraints are.
**Fix 1:** the fallback attempt now creates a **second, independent**
`Html5Qrcode` instance (fresh state manager) instead of reusing the one
that just failed.
**Cause 2 - "Take a photo":** untested against an actual phone photo
(the previous fix was only verified against a clean, synthetically
generated barcode image). Real photos are far larger (12-48MP) and can
be in any rotation relative to the barcode's own axis; the decoder
likely either choked on the raw resolution or - more fundamentally -
had no way to find a 1D barcode's scanlines when the photo was rotated
relative to it (unlike a QR code, EAN/UPC barcodes have no
orientation-independent finder pattern).
**Fix 2:** captured photos are now resized to a capped dimension and
tried in all four 90-degree rotations before giving up, and a failed
decode now shows a distinct "couldn't read a barcode in that photo"
message instead of reusing the camera-access error text.
**Tested:** reran the same ISBN 9786144259276 test from the previous
entry (still passes), plus a new case - rotated the same generated
barcode image 90 degrees with Pillow to simulate a sideways phone
photo, fed it through "Take a photo," and confirmed it still decoded
correctly via the rotation retry. Also confirmed, via the browser's own
dev-mode error overlay, that the previous "already under transition"
crash no longer appears when the live camera fails over to the fallback
attempt. `npm run build`/`npm run lint` pass.
**Lesson for next time:** when a fix depends on real device behavior
this environment can't reproduce (a physical camera, iOS Safari
specifically), say so explicitly as an open risk instead of reporting
it tested - the previous two iPhone-camera fixes were both shipped on
the strength of a synthetic test that didn't exercise the actual
failure mode.

## 2026-12-17 (second bug report, from an iPhone)

### Scan ISBN still didn't detect anything on iPhone Safari

**Problem (reported by the user again, this time from an iPhone):** even
after widening the scan box, the live camera scan still never detected a
real EAN-13 barcode held clearly in frame on Safari/iOS.
**Cause:** Safari doesn't implement the native `BarcodeDetector` API at
all, so on iPhone `useBarCodeDetectorIfSupported` was always falling
back to `html5-qrcode`'s pure-JS decoder running against a live
`getUserMedia` video stream - which is known to be unreliable on iOS
Safari specifically (autoplay/frame-capture quirks, and the decoder
competing with the video element for CPU in real time). A continuous
live scan was simply the wrong approach for this browser, not something
further tuning the box/fps could fix.
**Fix - rebuilt the scanner around several changes together:**
- `formatsToSupport` narrowed to `EAN_13`, `EAN_8`, `UPC_A`, `UPC_E`
  (some store stickers cover the ISBN barcode with a UPC one); QR
  dropped entirely.
- Live scan now requests `width: {ideal: 1280}`, `height: {ideal: 720}`
  and `advanced: [{focusMode: "continuous"}]` on the rear camera, so the
  decoder gets a sharper, higher-resolution frame instead of whatever
  low-res default the browser picked.
- Added a **"Take a photo"** button alongside the live view: a plain
  `<input type="file" accept="image/*" capture="environment">` opens
  the OS camera UI directly (bypassing `getUserMedia` entirely) and
  decodes the single captured still with `Html5Qrcode.scanFile` - this
  is the reliable path on iOS, since it hands Safari's own camera app a
  one-shot high-res photo to decode rather than asking its JS decoder to
  keep up with a live feed.
- On any successful decode (live or photo), the user now gets a short
  vibration (`navigator.vibrate`, Android/Chrome) and a white flash over
  the preview (works everywhere, including iOS where vibrate is a no-op)
  before the scanner closes.
- Decoded codes are checked against our own catalog first; a miss now
  calls Open Library (falling back to Google Books) with the code to
  resolve a **title**, and searches by that title instead of a dead
  ISBN - "not found" only shows if that lookup fails too. Added
  `lib/isbnLookup.ts` and `isIsbnInCatalog()` in `lib/catalog.ts` for
  this.
**Tested with ISBN 9786144259276** (not in our catalog sample): since
there's no physical camera/barcode available to test against in this
environment, generated a real EAN-13 barcode image for that ISBN by
hand (standard L/G/R-code + parity-table encoding, no library needed)
and fed it through the "Take a photo" path. It decoded correctly,
missed our catalog, called Open Library, got back "موت صغير Little
Death" by محمد حسن علوان, and searched by that title - confirmed via
screenshot. Repeated the same test with an ISBN already in the catalog
(`9789933354107`) to confirm the direct, no-lookup path still works
when the code *is* a match. `npm run build`/`npm run lint` pass.

## 2026-12-17 (bug report from production)

### Scan ISBN: camera opened but never actually scanned the barcode

**Problem (reported by the user on the live site):** tapping the barcode
button correctly opens the camera, but it never detects a barcode held
up to it, no matter how long it's pointed at one.
**Cause:** `components/ScanIsbnButton.tsx` used a square `qrbox: 220`
scan region - a sensible default for QR codes, which are square, but
EAN-13/EAN-8 (ISBN barcodes) are wide and short. At a normal holding
distance a square box crops the left/right edges of the barcode out of
the scan region, so almost no frame ever contains a complete, decodable
barcode.
**Fix:** changed the scan box to a wide rectangle matching a 1D
barcode's own proportions (`{ width: 280, height: 140 }` instead of a
single square number), and additionally set
`useBarCodeDetectorIfSupported: true` on the scanner, which lets
Chrome/Edge use their native `BarcodeDetector` API when available -
substantially more reliable at reading 1D barcodes than the pure-JS
fallback `html5-qrcode` otherwise uses.
**Verified:** `npm run build`/`npm run lint` pass. In the browser:
re-confirmed the modal still opens, closes, and reopens without
crashing (the earlier `stop()` fix still holds) and the manual-entry
fallback is unaffected. This sandboxed browser has no physical camera
or printed barcode to point it at, so the actual scan-detection
improvement itself could not be exercised here - that needs confirming
on a real device after deploy.

## 2026-12-17 (features branch merged and deployed to production)

### Merged the 9-feature branch to master and deployed to production

Ran `npm run lint` and `npm run build` one last time on the `features`
branch - both clean, nothing left to fix or commit. `master` hadn't
diverged since `features` branched off it, so the merge
(`git merge features --ff-only`) was a plain fast-forward; pushed both
`master` and `features` to GitHub, then deployed with
`vercel deploy --prod`.

**Verified on the live site** (https://bookguide.vercel.app), not just
locally: search, a book detail page (including the new WhatsApp/copy-
link share buttons), My List with a real wishlisted book and its
"Best way to buy" plan, the Stores and About pages, the dark mode
toggle, the Arabic/English switch (together with dark mode and RTL at
once), and that changing the governorate actually recalculates the
total - checked against a Rawazin listing specifically, since Rawazin
is the one store with real per-governorate fees: delivery dropped from
OMR 2.500 (Musandam's remote-area surcharge) to OMR 2.000 (Muscat) and
the total updated from OMR 6.700 to OMR 6.200 when the governorate was
changed. No problems found - console was clean except for noise from an
unrelated browser extension (Zotero) with no connection to the app.

## 2026-12-17

### Investigated reported SAR/USD pricing on Rawazin - turned out to be display-only

**Problem:** The user reported seeing SAR (ر.س) and USD prices when visiting
Rawazin (and another Zid store) in a live browser from outside Oman, and
asked that the scraper verify every listing's currency is OMR before this
refresh, fixing it if not.
**Cause:** Investigated by fetching a Rawazin product page's raw HTML
directly (`curl`, no JS execution) and diffing it against what a browser
renders. The server-rendered `Product` JSON-LD - what the scraper actually
reads - carried `"priceCurrency": "OMR"` and the correct OMR price. The
`SAR`/`ر.س` text only appeared in (1) a client-side country/currency
*selector* dropdown (`data-currency="SAR"` options for other GCC countries)
and (2) a client-side JS block that swaps currency symbols for display after
the page loads - both invisible to a plain HTTP fetch. Confirmed the same
for Unibook, Phenuq (`priceCurrency": "OMR"` in their JSON-LD) and Thawaqa
(`"currencyCode":"OMR"` / `"shopInfo":{"currency":"OMR"}` embedded directly
in its Shopify theme HTML). So the scraper was never actually affected -
the browser-visible SAR/USD is a purely cosmetic geo-based conversion that
only runs after JS executes.
**Fix:** No incorrect data existed to fix, but added a guard rail so a real
future currency regression can't silently corrupt `price_omr`: `scrape-zid.ts`
now reads `offers.priceCurrency` from each product's JSON-LD and rejects
(skips, with a warning) any listing where it's present and not `"OMR"`.
`scrape-shopify.ts` can't check per-product (`/products.json` has no
currency field), so it fetches the store's homepage once per scrape and
verifies the embedded `currencyCode`/`currency` field is `"OMR"`, throwing
(which the orchestrator in `scrape.ts` already treats as a skip-this-store
failure) otherwise.
**Verified:** Re-ran the full scrape; the console logged
`[thawaqa] verified store currency: OMR` and zero `[skip] unexpected
currency` warnings from any of the three Zid stores. Re-fetched three live
product pages afterward (one per affected store) and cross-checked their
JSON-LD against what ended up in `catalog.json` - currency, price, and
stock status all matched exactly (see "Catalog refresh" report below).

### Added price/stock history tracking

**Problem:** Wanted to start building toward "price dropped" / "back in
stock" badges, which need a previous value to compare against - nothing in
the pipeline retained one; each refresh simply overwrote `catalog.json`.
**Fix:** `scrape.ts` now archives whatever `catalog.json` currently holds to
`data/history/catalog-YYYY-MM-DD.json` *before* overwriting it (a no-op on
the very first run, when there's nothing yet to archive). A new script,
`scripts/add-price-history.ts`, runs at the end of the refresh pipeline
(after `trim-thawaqa.ts`, once the catalog is in its final shape): it loads
the most recent file in `data/history/`, matches each current listing to its
previous counterpart by `(store, url)`, and writes `prev_price_omr` /
`prev_in_stock` onto it. Matching by URL rather than ISBN/title was a
deliberate choice - URLs are stable per product on all four stores and don't
depend on the author-extraction regex or title-normalization matcher being
exactly right.
**Verified:** Ran it against this refresh's archived snapshot
(`data/history/catalog-2026-12-17.json`, the pre-refresh catalog) - see the
report below for the resulting diff counts. Spot-checked two individual
listings in `catalog.json` by hand and confirmed `prev_price_omr`/
`prev_in_stock` matched what that same URL held in the archived snapshot.

### Catalog refresh (base scrape -> targeted -> trim -> price-history -> audit)

Ran the full pipeline per the existing order in `CLAUDE.md`/README.

- **Per-store listing counts (vs. the 2026-11-11 catalog this replaced):**
  thawaqa 143 -> 146, unibook 117 -> 114, phenuq 96 -> 97, rawazin 104 -> 103.
  Total 460 -> 460 (coincidentally identical; the baseline sample sizes are
  fixed, so totals track `MAX_PRODUCTS`/trim constants, not real catalog
  growth).
- **Changes since the last refresh** (via `add-price-history.ts`, matched by
  store+URL against the archived prior catalog, 357/460 listings matched):
  15 price changes, 18 listings newly back in stock, 16 newly out of stock,
  103 listings with no prior match (new to the sample - expected, since the
  baseline ~80/store sample is a different random slice of each store's
  sitemap/products.json each run, not a fixed tracked set; only the 42 demo
  titles and any coincidental overlap carry history across refreshes).
- **Store failures:** none - all four stores scraped successfully, and the
  new currency guard rejected 0 listings.
- **Targeted titles:** 42/42 still resolve (`audit-targeted.ts`), 0
  duplicate URLs in the final catalog.
- **Bundle size:** `catalog.json` 224KB -> 244KB (the new `prev_price_omr`/
  `prev_in_stock` fields add a little weight); largest JS chunk after
  `npm run build` is ~266KB (`272121` bytes), comfortably under the ~300KB
  ceiling.
- **Spot-checks** (live JSON-LD vs. `catalog.json`, all three matched
  exactly on price, stock, and currency): Rawazin "Atomic Habits" (7.7 OMR,
  out of stock), Phenuq "1984" (4.00 OMR, in stock), Unibook "العادات
  الذرية" (4.20 OMR, out of stock).

## 2026-12-17 (features branch)

### Book detail page

Added `/book/[id]` (`app/book/[id]/page.tsx`), a `lib/catalog.ts` module
(shared `allBooks`/`fuse`/`delivery`/`lastUpdated`, previously computed
inline in `app/page.tsx` - moved so new pages don't each re-import and
re-group `catalog.json` separately), and made `BookCard`'s cover/title a
`next/link` to the book's detail page (`linkToDetail` prop, default true,
set to false on the detail page itself to avoid a redundant self-link).
The route param is `encodeURIComponent(book.key)` (e.g. `isbn:...` or a
normalized-title key) decoded back on the page; a client component reads
it via `useParams()` rather than the (possibly-async) `params` prop, to
match the rest of the app's all-client-component pattern.
**Verified:** `npm run build` (static `/` + dynamic `/book/[id]`) and
`npm run lint` both pass. Manually searched "atomic habits" in a real
browser, confirmed badges/results still render, clicked through to
`/book/isbn%3A9781847941831` and confirmed the full store comparison
(price, stock, delivery, total, Buy links) renders identically to the
search-results card.

### Home page sections

Added `lib/homeSections.ts` (computes "Price dropped", "Back in stock" and
"Under 3 OMR" from the `prev_price_omr`/`prev_in_stock`/`price_omr` fields
already on each listing - no catalog re-scrape needed) and `lib/demoTitles.ts`
(the 42 demo titles, split into an Arabic/English list for a "Popular in
Oman" section with language tabs). Reused `tokenize`/`scoreMatch` from
`scripts/lib/match-title.ts` as-is (not modified) to match demo titles
against grouped books, the same matching approach `trim-thawaqa.ts` already
uses. New `components/HomeSections.tsx` + `components/BookTile.tsx` render
these as horizontally-scrollable rows on the home screen, below the
participating-stores logos, only when there's no active search query.
**Verified:** `npm run build`/`npm run lint` pass. In a real browser:
confirmed all four sections render with real data (6/18/43 matching
listings respectively), old price shows struck through next to the new
price in "Price dropped", the Arabic/English tab switch swaps the
"Popular in Oman" row correctly, and a search for "1984" still returns
results (15) exactly as before.

### My List (wishlist)

`lib/wishlist.ts` stores saved book keys in `localStorage` (every read/write
wrapped in try/catch, matching the existing `lib/regions.ts` pattern), and
dispatches a `wishlist-changed` window event on write so every mounted
`useWishlist()` consumer - the heart button, the header's My List badge
count, and the `/my-list` page itself - re-reads and stays in sync without
a shared React context. `components/WishlistButton.tsx` (added to
`BookCard`, `stopPropagation`/`preventDefault`'d so it doesn't trigger the
card's title link) toggles membership; `components/MyListLink.tsx` (added
to both `TopBar` and `HomeHeader`) links to the new `/my-list` page and
shows a live count badge. That page reuses `BookCard` with a new optional
`extraTags` prop to surface "Price dropped"/"Back in stock" pills per
saved book, computed the same way as the home page sections.
**Verified:** `npm run build`/`npm run lint` pass. In a real browser:
searched "atomic habits", clicked its heart - it turned coral and the
header's My List badge immediately showed "1" - then opened My List and
confirmed the book appears there with its full store comparison intact
and persisted (no reload needed, since `localStorage` already held it).
Search itself still returns results as before.

### Best way to buy my list

New `lib/bestPlan.ts` computes the cheapest way to buy every in-stock book
on a list, reusing `quoteDelivery` from `lib/delivery.ts` unmodified (one
delivery-fee quote per store, on that store's combined subtotal, so a
free-shipping threshold is evaluated against what's actually being bought
there - not per book). Two candidate plans are compared: every feasible
single store (one that has all the listed books in stock) and a "split"
plan (cheapest in-stock listing per book, grouped by store, one delivery
fee per store actually used); the cheaper of the two is shown. A parallel
"worst" calculation (priciest feasible single store vs. a worst-case split
picking the priciest in-stock listing per book) gives a savings figure.
Books with no in-stock listing anywhere are set aside and listed as
unavailable rather than silently dropped. `components/BestBuyPlan.tsx`
renders the chosen plan on `/my-list`, labelled "buy from one store" or
"split across stores".
**Verified:** `npm run build`/`npm run lint` pass. Seeded three books
known to all be in stock at Unibook into the wishlist (via `localStorage`,
in a real browser) - the plan correctly chose the single-store option,
and the grand total (OMR 18.500) matched `8.000 + 4.800 + 4.700 + 1.000`
delivery by hand. Search still returns results afterward.

### Scan ISBN

Added `html5-qrcode` (npm) and `components/ScanIsbnButton.tsx`: a barcode
button next to the search bar opens a modal that dynamically `import()`s
`html5-qrcode` only once opened (kept out of the main bundle - confirmed
in the build output: its chunk, ~362KB, isn't among the scripts the home
page's prerendered HTML actually references) and scans for EAN-13/EAN-8
(ISBN) codes via the device camera, falling back to a manual-entry text
field that's always visible alongside it. A scanned or typed code is fed
straight into the existing search box state, so it's found via the
already-weighted `isbn` Fuse.js key - no search logic touched.
**Problem found while verifying:** opening the modal, closing it, and
reopening it (or just opening it where no camera exists) crashed the
whole page with `Error: Cannot stop, scanner is not running or paused.`
**Cause:** the scanner's cleanup `useEffect` called `scanner.stop()`
unconditionally; `html5-qrcode`'s `stop()` throws *synchronously* (not
just a rejected promise) when the scanner never reached a running state -
e.g. the camera failed to start, or the modal unmounted before `start()`
resolved - so the existing `.catch()` never ran and React surfaced the
throw as an uncaught render error.
**Fix:** wrapped the `stop()` call itself in try/catch (in addition to the
promise `.catch()`), falling back to a bare `scanner.clear()` in the
catch branch.
**Verified:** `npm run build`/`npm run lint` pass. In a real browser (no
camera device in this environment, so every open exercises the failure
path): opened the modal, closed it, reopened it - no crash, console clean.
Typed a real ISBN (`9789933354107`) into the manual-entry fallback and
confirmed it populated the search box and returned the matching book as
the top result.

### Stores page

Added `/stores`: each of the four stores' logo, city, number of distinct
books currently in the catalog sample, delivery rules read straight from
`data/delivery.json` (flat fee / "varies by governorate" / free-shipping
threshold / estimated delivery time, with a "TBD" fallback for the
still-unscraped per-store delivery-time fields), and a link to the
store's homepage. Reused `STORE_NAMES`/`STORE_HOMEPAGES`/`STORE_LOGOS`
from `lib/stores.ts` and `delivery` from `lib/catalog.ts` - no new data
pipeline, no scraper changes.
Added a `STORE_CITIES` map to `lib/stores.ts`. Rather than guess, I
fetched each store's own published commercial address: Thawaqa's and
Unibook's site footers state an address in محافظة مسقط (Muscat
governorate); Rawazin's homepage has an explicit "العنوان التجاري"
(commercial address) section stating مسقط (Muscat); Phenuq's contact
section states "سلطنة عمان | ولاية صور" (Sur) - notably *not* Muscat
like the other three, which a guess would likely have gotten wrong.
(A plain keyword search for "مسقط"/"Muscat" on Rawazin's homepage also
turned up a false positive - a product listing titled "مجلة نزوى"
("Nizwa Magazine") - confirming city data needed to come from each
store's own address section, not an incidental text match.)
Added a small reusable `components/NavLink.tsx` and linked to `/stores`
from both headers (`TopBar`, `HomeHeader`).
**Verified:** `npm run build`/`npm run lint` pass (new static `/stores`
route). In the browser: all four store cards render with the right
city, book count, and delivery summary (confirmed Phenuq shows Sur, not
Muscat); switched to Arabic and confirmed RTL layout and translated
labels; re-confirmed ordinary text search (`"البعث"`) still returns
results from the home page.

### Share buttons

Added `components/ShareButtons.tsx` to the book detail page: a WhatsApp
share link (`https://wa.me/?text=...` with the book title and page URL,
URL-encoded) and a copy-link button (`navigator.clipboard.writeText`,
wrapped in try/catch, with a 2-second "Link copied" confirmation).
**Problem found while verifying:** the first page load logged a React
hydration-mismatch error. **Cause:** the component built the share URL
with `typeof window !== "undefined" ? window.location.href : ""` at
render time - exactly the server/client branch pattern React's own
hydration-mismatch message warns about, since this page is still
server-rendered once even though it's a client component. **Fix:**
start `shareUrl` as an empty string (same value on server and client)
and fill it in from `window.location.href` inside a `useEffect` after
mount, matching the existing localStorage-hydration pattern already
used on this page for the saved region.
**Verified:** `npm run build`/`npm run lint` pass. In the browser: the
hydration error is gone on a fresh load; the WhatsApp link's `href`
correctly URL-encodes the Arabic title and page URL. The copy-link
click itself couldn't be fully observed in this automated test
environment - `navigator.clipboard.writeText` hung waiting on a
clipboard permission prompt with no one to grant it - but this is a
testing-harness limitation, not an app bug; the code already degrades
safely (try/catch) if the browser denies or can't resolve that
permission. Re-confirmed ordinary text search still works afterward.

### About page and footer

Added `app/about/page.tsx` ("What is BookGuide?", "How it works" in 3
steps, and "Limitations of this site" - a user-friendly rewording of
CLAUDE.md's "Known issues": sparse per-store sampling and simplified
delivery fees, without developer jargon). Added `components/Footer.tsx`
(an About link, the catalog's last-updated date, and a disclaimer that
prices/stock are approximate and to confirm on the store's own site)
and mounted it once in `app/layout.tsx` so it appears on every page.
Linked `/about` from `TopBar` alongside the existing Stores/My List
links.
**Verified:** `npm run build`/`npm run lint` pass (new static `/about`
route). In the browser: the About page and footer render correctly in
both Arabic (RTL) and English; the footer's last-updated date matches
the catalog; no hydration errors on a fresh load. Re-confirmed search
still works from the home page.

### Dark mode toggle

Added a dark mode toggle that fits the existing cream/navy palette, with
no changes to scraper, search, total-cost, or badge logic.
Added `lib/theme.tsx` (`ThemeProvider`/`useTheme()`, mirroring
`lib/i18n.tsx`'s own localStorage-persisted provider pattern exactly),
`components/ThemeToggle.tsx` (sun/moon icon button, light/dark variants
like `LanguageToggle`), and wired it into `app/layout.tsx` and both
headers (`TopBar`, `HomeHeader`).
Extended `app/globals.css`'s `@theme` block with three new tokens -
`--color-navy-deep` (chrome that must always stay dark navy: headers,
solid buttons, badges sitting on a fixed-color background), `--color-surface`
(card backgrounds), `--color-ink-muted` (secondary text) - plus a `.dark`
class block overriding `--color-cream`, `--color-cream-dark`, `--color-navy`
(now semantic "ink" that inverts), `--color-navy-light`, `--color-surface`,
and `--color-ink-muted`. Updated ~20 components/pages: badges and buttons
with a fixed-color background (gold "cheapest" badge, "fastest" badge, all
solid-navy buttons/header) now use `-deep`/literal white instead of the
semantic (inverting) navy/white, so their contrast stays correct in dark
mode; `bg-white` card backgrounds became `bg-surface`; `text-neutral-400/
500/600` became `text-ink-muted`.
**Problem found while verifying:** after wiring everything up, toggling
dark mode changed the icon and set `localStorage`/the `dark` class
correctly, but nothing on the page visually changed. **Cause:** the
existing `@theme inline { ... }` block (inherited from the project's
original setup, needed because it also defines `--font-sans: var(--font-geist-sans)`,
a reference to another CSS variable) was inlining *every* value in that
block as a static literal at build time - including the color tokens -
so generated utilities like `.bg-cream` compiled to a hardcoded hex
value instead of `background-color: var(--color-cream)`. A `.dark`
class override therefore had nothing to override at the utility level.
**Fix:** split the single `@theme inline` block into two - `@theme inline`
for just the two font variables that genuinely need resolving against
another CSS variable, and a plain `@theme { ... }` for the color tokens,
which now compiles to `var()`-based utilities `.dark` can actually
override. Verified via the compiled CSS in `.next/` directly.
**Second problem found while verifying:** store logos (rendered with
`mix-blend-multiply` so a white logo background disappears into the
page) turned nearly invisible in dark mode, since multiply blending
needs a *light* backdrop to read dark logo lines, and the backdrop
itself had gone dark. **Fix:** wrapped each logo in a small `bg-white`
tile that stays literal white regardless of theme (`components/Hero.tsx`'s
"Participating Bookstores" row and `app/stores/page.tsx`'s store cards).
**Verified:** `npm run build`/`npm run lint` pass. In the browser:
toggling dark mode now correctly re-themes the whole page (backgrounds,
text, cards, badges, buttons) while store logos stay legible on their
white tiles; toggling back to light mode reverts cleanly; the choice
persists across a full reload; tested together with Arabic/RTL (works
in both directions) and re-confirmed search still works in dark mode.

## 2026-11-11

### Node.js was not installed

**Problem:** `node`/`npm` were not available in the shell at all.
**Cause:** Fresh machine, nothing installed yet.
**Fix:** Installed Node.js LTS via `winget install OpenJS.NodeJS.LTS`.
**Verified:** `node -v` → `v26.13.0`, `npm -v` → `11.20.0` in a fresh shell.

### `create-next-app` refused the project directory name

**Problem:** `npx create-next-app .` failed with "name can no longer
contain capital letters".
**Cause:** `create-next-app` derives the npm package name from the target
directory's basename, and the project lives in `C:\BooksStores`
(capitalized) — npm package names must be lowercase.
**Fix:** Scaffolded into a temporary lowercase directory
(`C:\booksstores-tmp`), copied the files into `C:\BooksStores`, and set
`"name": "omani-books-compare"` directly in `package.json`.
**Verified:** `npm run dev` and `npm run build` both ran successfully
afterward.

### Zid stores block `/api/` in `robots.txt`

**Problem:** Planned to pull product data from each Zid store's internal
API, but that would ignore the site's published crawling rules.
**Cause:** `robots.txt` on Unibook, Phenuq, and Rawazin all explicitly
`Disallow: /api/`.
**Fix:** Switched to a robots-compliant source: fetch each store's public
`sitemap_products.xml` for product URLs, then parse the
`<script type="application/ld+json">` `Product` block that's already
embedded in every product page (the same structured data the stores
publish for Google's rich search results).
**Verified:** Manually fetched a sample product page from each of the
three stores and confirmed the JSON-LD block parses to the expected
`name`/`sku`/`offers.price`/`offers.availability` fields.

### "Out of stock" markup is present on in-stock pages too

**Problem:** Initially planned to detect stock status by searching the
HTML for "نفدت الكمية" (sold out) / "نبهني عند التوفر" (notify me) text.
**Cause:** That markup block (`class="... js-section-out-of-stock d-none"`)
is always present in the page's DOM, just hidden with a CSS class and
toggled by client-side JS — so its mere presence proves nothing about
actual stock.
**Fix:** Used the `offers.availability` field from the page's `Product`
JSON-LD instead, which reflects server-rendered truth.
**Verified:** Cross-checked a known in-stock Rawazin product — the hidden
out-of-stock block was present in the raw HTML, but `offers.availability`
correctly read `"InStock"`.

### Rawazin scraper collected 0 listings on first run

**Problem:** `scrape-zid.ts` returned 80/80 listings for Unibook and
Phenuq but 0 for Rawazin, with no fetch errors logged.
**Cause:** The JSON-LD extractor matched on `parsed["@type"] === "Product"`
(capital P). Unibook and Phenuq both use `"Product"`, but Rawazin's pages
use lowercase `"product"` — so every Rawazin page was fetched
successfully but silently failed the type check.
**Fix:** Made the `@type` comparison case-insensitive
(`parsed["@type"].toLowerCase() === "product"`).
**Verified:** Re-ran the scraper for Rawazin only
(`scripts/rescrape-rawazin.ts`) and got 80/80 listings, merged into
`data/catalog.json` (confirmed store counts with a one-off `node -e`
script: `thawaqa: 80, unibook: 80, phenuq: 78, rawazin: 80`).

### Stale sitemap entries (404s)

**Problem:** A meaningful fraction of sitemap URLs on the Zid stores
(roughly a third, on Phenuq) 404 — products that were removed or renamed
without the sitemap being regenerated.
**Fix:** The scraper requests `MAX_PRODUCTS + 40` URLs from the sitemap
instead of exactly the target count, and skips (rather than aborts on)
any non-200 response, so a bad sitemap entry just costs one wasted
request instead of shrinking the catalog.
**Verified:** Final per-store counts landed at or near the 80 target
(78 for Phenuq, 80 for the other three) despite the 404s logged during
the run.

### Arabic diacritic-stripping regex accidentally ate digits

**Problem:** First draft of `normalizeArabic()` used a single character
range from the first tashkeel mark to the superscript alef
(`\u064B`–`\u0670`) to strip diacritics.
**Cause:** The Arabic-Indic digits ٠-٩ (`\u0660`–`\u0669`) sit *inside*
that numeric range, so a book title or price containing Arabic-Indic
digits would have had them silently deleted.
**Fix:** Built the diacritics regex from two separate code-point ranges
(`\u064B`–`\u065F` and `\u0670`) instead of one contiguous range, and
wrote every Arabic character in `lib/arabic.ts` from its numeric code
point rather than a pasted glyph, to keep the exact character set
auditable.
**Verified:** Added test cases (diacritics, tatweel, alef/taa-marbuta
variants, and literal Arabic-Indic digits) and confirmed with
`[...output].map(c => c.codePointAt(0))` that digits survive unchanged
while diacritics/tatweel are removed and letter variants are collapsed.

### ESLint flagged the localStorage-hydration pattern

**Problem:** `npm run lint` failed with
`react-hooks/set-state-in-effect` on both the saved-region and
saved-language `useEffect`s.
**Cause:** That rule treats any `setState` call inside a `useEffect` as a
smell, including the standard "read a persisted value after mount,
since `localStorage` isn't available during SSR" pattern used here.
**Fix:** Added a scoped `eslint-disable-next-line` with a comment
explaining why, rather than restructuring already-correct code.
**Verified:** `npm run lint` passes with no errors.

### TypeScript build error on the Fuse.js generic type

**Problem:** `npm run build` failed type-checking:
`Fuse<SearchableBook>` was not assignable to the `Fuse<Book>` parameter
of `searchBooks`.
**Cause:** `SearchableBook` (an internal type with extra normalized
search fields) is a superset of `Book`, but Fuse's `getFn` option makes
`Fuse<T>` invariant in `T`, so a `Fuse<SearchableBook>` instance isn't
treated as a `Fuse<Book>`.
**Fix:** Exported `SearchableBook` from `lib/search.ts` and changed
`searchBooks`'s parameter type to `Fuse<SearchableBook>` to match what
`createSearchIndex` actually returns.
**Verified:** `npm run build` compiles, type-checks, and prerenders the
page successfully.

### Slug-matching false positives from short-word substring collisions

**Problem:** Built `scripts/scrape-targeted.ts` to guarantee ~40 specific
demo titles show up in the catalog, by matching each title's words against
Zid stores' sitemap URL slugs (and, after fetching, against the real
scraped title) to decide what to keep. The first run claimed "42/42 titles
found," but spot-checking the log showed "Dog Man" confirmed as a match
for "Milkman," and "draw goua che 12x12ml" (a craft-paint product)
confirmed for "The Alchemist."
**Cause:** The match score allowed one word to count as a hit if it was a
substring of the other ("so slugs that split/concatenate words differently
than the real title still match"). But short common fragments are
*coincidentally* substrings of unrelated longer words: "man" is literally
inside "mil**man**", "che" is inside "al**che**mist", and "ends" is inside
"fri**ends**" — so "Milkman" matched any slug containing "man," and
"It Ends with Us" matched "Fox and His Friends."
**Fix:** Replaced plain substring containment with a stricter rule in
`scripts/lib/match-title.ts`: two words only count as equivalent if one is
a prefix/suffix of the other *and* the length difference is small (≤2
chars) — catches real noise like a trailing colon or a dropped letter,
not arbitrary shared fragments.
**Verified:** Wrote `scripts/audit-targeted.ts`, a read-only script that
re-checks every title already in `data/catalog.json` against the fixed
matcher with no new network requests. Re-ran it and confirmed all the
known-bad matches (Dog Man, draw-goua-che, Fox and His Friends, and a
"How to Win Friends" listing that had been double-counted for "It Ends
with Us") no longer pass, while every title that *was* a correct match
still is. Two titles ("رحلة عقل" and "البعث") still get a same-words,
different-book match in one store each — flagged in the README rather
than "fixed," since that's an inherent limit of bag-of-words matching on
short, generic phrases, not a bug.

### Delivery fees looked dynamic-only, but weren't on every store

**Problem:** Needed real delivery fees to replace the `"TODO"`
placeholders in `data/delivery.json`. Fetching Unibook's
`/shipping-and-payment` page with `curl` and grepping for `"رسوم الشحن"`
(shipping fee) only turned up a Vue `v-for="cost in shippingMethodData.cost"`
template directive with no number next to it — looked like the real
numbers only existed after client-side JS populated `shippingMethodData`,
which a plain HTTP fetch can't see.
**Cause:** Zid's theme renders that `v-for` block server-side with the
real value already interpolated (a Vue-syntax template that's actually
SSR'd, then hydrated client-side) — the fee rows further down the same
page *did* have real numbers; the first grep just hadn't looked far enough
past the directive to see them.
**Fix:** Grepped for the rendered `<span class="color-primary s-content">`
value itself instead of the `v-for` directive, and read enough
surrounding context on each row to see which courier/coverage it
belonged to (ruling out, for example, Phenuq's 5 OMR and 8 OMR rows, which
turned out to be international rates to the UAE and Saudi Arabia, not
domestic Oman pricing).
**Verified:** Cross-checked each kept figure against its row's declared
coverage (city list) before writing it into `data/delivery.json`:
Thawaqa 2 OMR flat (from the original brief), Unibook 1 OMR flat and
Phenuq 1 OMR flat (each store's lightest domestic weight tier, both with
~113+ city/nationwide coverage), Rawazin 2 OMR flat except 2.500 OMR for
Musandam and Al Wusta specifically, which Rawazin's own table lists under
a separate "remote areas" shipping option.

### Full Thawaqa catalog bloated the client JS bundle to 4.7MB

**Problem:** After `scrape-targeted.ts` pulled in Thawaqa's entire
catalog (to guarantee the demo titles would be found there), `catalog.json`
grew to 5.5MB and the resulting client JS chunk hit 4.7MB — a serious
problem for a site that's supposed to be mobile-friendly; that's megabytes
of dead weight downloaded on every visit for books nobody searched for.
**Cause:** "Fetch everything, it's cheap for Thawaqa" was true for the
*scraping* cost (a handful of bulk JSON requests) but ignored the
*shipping* cost — the whole catalog gets imported directly into the
client bundle (`app/page.tsx` does `import catalogData from
"@/data/catalog.json"`), so its size is the site's size.
**Fix:** `scripts/trim-thawaqa.ts` keeps only the Thawaqa listings that
match one of the demo target titles, plus a small baseline sample (80) of
the rest for general browsing — discarding the remaining ~14,100 products
that were pure bundle weight.
**Verified:** `data/catalog.json` dropped from 5.5MB to 224KB and the
largest JS chunk from 4.7MB to 248KB. Re-ran `audit-targeted.ts`
afterward and confirmed all 42 target titles still resolve to a match
(nothing useful was discarded, only the untargeted long tail).

### Custom Tailwind color tokens silently didn't render

**Problem:** After redesigning the UI around a cream/navy palette defined
in `app/globals.css`'s `@theme inline` block, the navy header bar and the
active language-toggle pill both rendered with **no background at all** -
completely invisible against the page.
**Cause:** `getComputedStyle(el).backgroundColor` came back
`rgba(0,0,0,0)` even though `bg-navy` was applied and `text-navy` worked
fine elsewhere on the same page. The dev server (`next dev`) had been
running continuously since *before* these color tokens were added, and
Turbopack's filesystem cache for dev (on by default in Next.js 16) never
picked up the new theme tokens.
**Fix:** Killed the running dev server, deleted `.next/`, and restarted
`npm run dev` fresh. No code changes were needed - the CSS was already
correct.
**Verified:** Same elements rendered with the correct navy background
immediately on the next reload.

### "Cheapest"/"fastest" badges were awarded to out-of-stock listings

**Problem:** Live-testing a search for a book that happened to be out of
stock at all four stores, the "cheapest total" badge still appeared on
one of the out-of-stock rows - implying it was the best buy when it
couldn't actually be bought there.
**Cause:** `computeBadges()` only checked that a row had a computed total
(`total_omr !== null`); it never checked `listing.in_stock`. An
out-of-stock row with a known price and delivery fee still produces a
valid total and can "win" the cheapest/fastest comparison.
**Fix:** `computeBadges()` (`lib/rows.ts`) now filters to
`rows.filter(r => r.listing.in_stock)` before computing the
cheapest/fastest/within-budget sets, so a badge is never shown on
something that isn't actually purchasable there.
**Verified:** Re-ran the same out-of-stock search - no badges appear
anywhere now. Searched "Atomic Habits" (in stock at two stores) - the
cheapest badge still correctly appears on the cheaper in-stock listing.

### Real store logos needed three different fixes, not one

**Problem:** Replacing the letter-tile placeholders with each store's
real logo (linked to its homepage), three different problems showed up:
Thawaqa's logo was invisible on its own navy tile; Unibook's logo was a
blank white square; and after switching to "just the logo, no background
shape" per request, Rawazin's logo displayed with an ugly white box
around it that didn't match the page.
**Cause:** Three unrelated causes bundled into one feature. (1) Thawaqa's
logo PNG is a muted navy/gray wordmark on a transparent background,
invisible against an equally dark navy tile. (2) Unibook's only logo
asset is pure white artwork on a transparent background, and the resize
URL used `img.zid.store`'s `background=white` proxy parameter, which
bakes an opaque white canvas behind an already-white logo. (3) Rawazin's
only hosted logo is a flat JPEG - JPEG has no alpha channel, so it can
only ever have its own baked-in white square background, with or without
a proxy.
**Fix:** Switched all four logos to their raw, unproxied source URLs so
any real transparency survives intact. Applied a CSS `invert` filter to
Unibook's logo specifically (flips white-on-transparent to
black-on-transparent, readable on a light page). Applied
`mix-blend-mode: multiply` to all four logos, which makes Rawazin's baked
-in white square disappear into the page background (white blended via
multiply is a no-op) while doing nothing visible to the genuinely
transparent logos.
**Verified:** Opened each raw logo URL directly in a browser tab first to
confirm its actual transparency/colors before wiring it into the app.
After the fix, all four logos render cleanly directly on the page
background with no visible box or shape around any of them.

### Book cover image was distorted trying to match the result-list height

**Problem:** After merging the cover image and the store-listing rows
into one unified card, the cover looked wrong - often showing only a
cropped sliver of the actual artwork instead of the full cover.
**Cause:** The image container used `self-stretch` (to match the height
of its flex sibling, the list of store rows) with `object-cover`. For a
book carried by three or four stores, that stretched the box into a
tall, narrow strip, and `object-cover` cropped the cover image to fill
that arbitrary, content-dependent shape rather than preserving its own
proportions.
**Fix:** Gave the image a fixed `aspect-[2/3]` box sized by width only
(matching a typical book-cover ratio), with `self-start` so it no longer
stretches to match its sibling's height, and switched to `object-contain`
so the whole cover is always visible (letterboxed against the page's own
cream color on any proportion mismatch) instead of cropped.
**Verified:** Re-searched "Atomic Habits" - the cover now displays fully
and undistorted regardless of how many store rows are listed beside it.

### `vercel link` rejected the project name (again)

**Problem:** `vercel link --yes` failed with "Project names ... must be
lowercase," refusing to link the project at all.
**Cause:** Same root cause as the very first `create-next-app` failure
in this log - the Vercel CLI, like `create-next-app`, derives a default
project name from the current directory's basename, and the project
lives in `C:\BooksStores` (capitalized).
**Fix:** Passed an explicit lowercase name: `vercel link --yes --project
bookguide`.
**Verified:** Linked successfully to `aysh6/bookguide`; `vercel deploy`
then built and published without error.

## 2026-12-19 (removed "TODO" delivery times + made "not found" link out to each store's own search)

### "TODO" delivery times

**Problem:** `data/delivery.json` had `"estimated_days": "TODO"` for
Thawaqa, Unibook and Rawazin (Phenuq already had a real `"1-2"`). The UI
never showed the literal word "TODO" - both display spots already
special-cased it into a translated "TBD"/"غير محدد" string - but the user
wanted the pages re-checked for a *real* published estimate first, and
anything still unknown hidden rather than shown as a placeholder at all.
**Fix:** Re-fetched each store's own shipping/FAQ page by hand (curl +
a small Node text-extraction script, writing to a `.scratch/` folder
since Windows Git Bash doesn't translate `/tmp/...` paths used inside
inline Node code):
- Thawaqa's `/pages/delivery-returns` states delivery is 2 OMR to every
  governorate and to contact them if the order hasn't arrived "within 5
  days" - set `estimated_days` to `"5"`.
- Rawazin's `/faqs` spells out its real courier options: its own Seeb-only
  courier (same/next day, not modeled here), Dalili within Muscat
  (24-48h), Dalili outside Muscat (within 48h), and Aramex abroad (3-5
  days). The app only models Rawazin's domestic by-region fee, so the
  relevant figure is the Dalili 24-48h range - set `estimated_days` to
  `"1-2"`.
- Unibook's `/shipping-and-payment` lists per-city *fee* tiers only, with
  no delivery-time statement anywhere on the page and no FAQ/terms page
  at all - genuinely nothing published. Left unknown.

Redesigned how "unknown" is represented instead of leaving the `"TODO"`
magic string in place: `StoreDelivery.estimated_days` (`lib/types.ts`) is
now `string | null`, `null` meaning "not published." `lib/rows.ts`'s
`parseLeadingDays()` returns `Infinity` immediately for `null` (previously
it already returned `Infinity` for `"TODO"` since that string has no
digits - so `computeBadges()`'s "fastest delivery" badge, which already
only compares in-stock rows with `days_sort_key !== Infinity`, needed no
logic change at all). `StoreRow.tsx` and `app/stores/page.tsx` now hide
the whole delivery-time line when the value is `null`, instead of
substituting translated placeholder text - removed the now-unused
`estimatedDaysUnknown` i18n key.
Grepped the repo afterward for any other stray `"TODO"` - the only other
hits are two unused `"TODO"` union members on `fees_by_region`/
`free_over_omr` in `lib/types.ts`, which no store's data actually uses and
which the existing fee-display logic already guards with `typeof === "number"`
checks (unrelated to delivery *time*, left alone).
**Verified:** `npm run dev`, searched for books carried by each store -
Thawaqa's row now reads "Delivery time: 5", Rawazin's "Delivery time:
1-2", Unibook's row has no delivery-time line at all (not even a dash).
Also checked `/stores`, same result there. Re-tested the "Fastest
delivery" badge on a few multi-store books to confirm it keeps landing on
the in-stock row with the lowest real day count, never on a row with an
unknown time.

### "Not found" now links out to each store's own search

**Problem:** A zero-result search only said "Sorry, book not found" and
offered to clear the search - a dead end, even though the book is very
likely carried by one of the four stores outside our ~80-item-per-store
sample.
**Fix:** `components/NotFoundState.tsx` now takes the current `query` and,
below the existing message, adds "Our sample may not include every book.
Search for it directly in each store:" followed by four logo buttons
(Thawaqa, Unibook, Phenuq, Rawazin) that each open that store's own live
search-results page for the same query in a new tab. New
`storeSearchUrl()` helper in `lib/stores.ts` builds each URL from a
per-store base + `encodeURIComponent(query)`.
Found each store's real search URL by submitting an actual search on
their live site and reading back the resulting address, rather than
assuming one shared pattern:
- Thawaqa (Shopify): `/search?q=`
- Unibook, Phenuq (Zid): `/products?q=`
- Rawazin (Zid): `/products?search=` - its storefront theme reads a
  different query parameter than Unibook's and Phenuq's, even though all
  three run on the same platform; confirmed because navigating directly
  to `/products?q=` on Rawazin loads the generic all-products page with
  an empty search box, while submitting the real search box redirects to
  `?search=` and genuinely filters results.
**Verified:** Searched for an Arabic title not in the catalog ("مئة عام من
العزلة") and an English one ("Zzyzx Nonexistent Test Title"). Clicked
every store button for both queries: each opened a new tab on that
store's real, correctly-filtered search-results page (confirmed by page
title and, for the Arabic query, the matching book cover actually
appearing in Rawazin's and Thawaqa's results). Checked the new section in
Arabic/RTL and English/LTR, and in light and dark mode - logos render on
a white tile in both, hint text and button labels translate, and button
order mirrors correctly under RTL.
