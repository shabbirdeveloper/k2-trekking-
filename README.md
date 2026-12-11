# K2 Trekking & Expedition

Standalone Next.js App Router project for the public K2 Trekking & Expedition website. The production export includes 70 public HTML routes, with 20 tour packages and 40 guides. Photos, typefaces and the business logo are bundled with the site.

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

## SEO and hosting

The new site uses the current production domain in canonical tags. It preserves the existing tour and guide paths with trailing slashes and serves the prior `/sitemap_index.xml` address. Each page exports metadata, and relevant routes include travel agency, itinerary and FAQ structured data. The public Skardu office listing is available through `/locations.kml`.

For staging, set `K2_NOINDEX=1` in the build environment or use a protected preview. For launch, publish `out/` to a separate document root and serve the directory indexes. Validate the existing URLs, known redirects, sitemap, contact links and rate details before switching production traffic. A separate project folder keeps the live WordPress installation available until that switch.

## Updating the migration snapshot

```sh
node scripts/capture-wordpress.mjs --refresh
npm run import:wordpress
npm run build
```

The capture uses public pages and sitemaps. The importer sanitizes article HTML, removes scripts and WordPress widgets, and mirrors first-party image assets. Review the import report and the resulting pages before publishing a refreshed snapshot.
