# K2 Trekking & Expedition

Standalone Next.js App Router project for the public K2 Trekking & Expedition website. The production export includes 69 indexable pages, with 20 tour packages and 40 guides. Photos, typefaces and the business logo are bundled with the site.

## Start the project

Use Node.js 24 LTS and run the following commands from this directory.

```sh
npm ci
npm run dev
```

For a production preview, build first and open [the local preview](http://127.0.0.1:4174/).

```sh
npm run build
npm run preview
```

The contents of `out/` form the deployable site. The preview server binds to loopback and uses port 4174 by default. It accepts an optional alternative port after `npm run preview --`.

## Content and enquiries

- `content/site.json` holds the migrated editorial content, tour dates, prices, FAQ answers and asset references. `content/import-report.json` records the original capture and exclusions. Edit the local content before rebuilding. The public site does not fetch from WordPress.
- `public/media/` contains the original imagery resized to WebP, including the brand and affiliation marks. The REGO logo links to the partner website.
- The trip planner prepares an enquiry with the selected package, travel month and contact details. Visitors choose WhatsApp or their email app to send the draft to the Skardu office. Existing bookings, submissions, comments and subscriber records require a separate data migration if needed.
- Calendar listings and prices are from the public source. In particular, the K2 Base Camp card showed US$2,200 and its departure table showed US$2,100. The tour page asks visitors to confirm the departure year and price. The business needs to confirm current rates before launch.

## Homepage trip planning

The illustrated route and altitude chart share the same nine stops in `components/trek-route.tsx`. Horizontal spacing represents the order of stops. The finder uses the catalogue price, longest listed duration and indicative difficulty bands in `lib/trip-search.ts`. Review these bands with the guides before launch.

The panorama at `/#panorama` is a cylindrical terrain illustration viewed from above Concordia. Its source is [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) accessed 2026-12-15, with SRTM terrain data courtesy of the U.S. Geological Survey. Lighting, snow, clouds and surface detail are illustrative. The browser loads the bundled WebP. To recreate it, run `node scripts/render-concordia.mjs` and then rebuild. This optional step caches elevation tile N35E076 locally. Keep the viewer's landmark angles in sync if changing the viewpoint.

The comparison at `/#compare` uses the same catalogue and effort bands. Review route notes and listed objectives in `content/trip-comparison.ts` whenever itineraries change. A blank height means the package has no confirmed single objective elevation. The comparison shows “Ask a guide” in that case.

Only enter dates confirmed by the Skardu office in `content/confirmed-departures.json`. Keep it as an array with one object per trip and start date. Each record needs these fields.

| Field | Value |
| --- | --- |
| `path` | Exact tour path from `content/site.json`, including both slashes |
| `start`, `end` | Departure and end dates including the year, in YYYY-MM-DD format |
| `usd` | Confirmed numeric price in US dollars |
| `seats` | Integer places remaining, with zero for a full departure |
| `verifiedOn`, `validThrough` | Date checked and last day the availability can be displayed, both YYYY-MM-DD in Pakistan time |

Run `node --test scripts/trip-search.test.mjs` to check the schedule and finder, then rebuild and publish `out/` after each inventory change. The page uses a snapshot and never reserves places. Past, expired and conflicting records are hidden. With no matching records the visitor can still request dates on WhatsApp or by email. Yearless legacy dates supply only the usual travel months.

## SEO and hosting

The production origin is `https://www.k2trekkingandexpedition.com`. Vercel redirects the bare domain to this host. Keep the canonical URLs, sitemaps, structured data and `llms.txt` aligned with that destination. Tour and guide paths retain their trailing slashes. `/sitemap_index.xml` points to the public page sitemap and Skardu office listing. The previous `/category/tours/` archive permanently redirects to `/blogs/` in the preview server and on Apache hosts that use the exported `.htaccess`. Configure the equivalent HTTP 301 on other hosts. The exported archive fallback points to the guide library and carries `noindex`.

The shared layout loads Ahrefs Web Analytics once per document. Set `K2_NOINDEX=1` on staging builds to omit the script and disable indexing. The enquiry form opens WhatsApp or email drafts from buttons because click analytics can collect link URLs containing private enquiry details.

`npm run build` prepares intrinsic image sizes and 1200 × 630 social covers from the local media library. The export uses self-hosted Montserrat and Poppins fonts. Publish `out/` to a separate document root, serve directory indexes, and cache fingerprinted `/_next/static/` files with a long immutable lifetime. Serve HTML with revalidation so a deployment can update titles and canonicals immediately. Keep the public WordPress site available until the cutover. For staging, set `K2_NOINDEX=1` during the build and use a protected preview for private review.

After each build, run `npm run verify:search` to check metadata, crawl directives, required schema, image sizing, three-click reachability and the sitemap. Use the production URLs to check the HTTP redirect, Google rich result eligibility, and real-user Core Web Vitals after launch.

Owner verification before launch: compare the published Skardu business name, street address, phone and map pin with the Google Business Profile. Confirm current tour pricing and availability before adding `Offer` data. Provide official opening hours or a founding year before publishing those facts. The four guides without a source modification date retain their known publication dates.

## Updating the migration snapshot

```sh
node scripts/capture-wordpress.mjs --refresh
npm run import:wordpress
npm run build
```

The capture uses public pages and sitemaps. The importer sanitizes article HTML, removes scripts and WordPress widgets, and mirrors first-party image assets. Review the import report and the resulting pages before publishing a refreshed snapshot.
