# Audit checklist

Give every item a status: **pass**, **fail** (quote the evidence: `file:line`, URL, or the exact tag), or **n/a** (say why). Search before you open files; open only the lines a search points to. Search the whole repository (location data often lives in `data/`, `lib/`, `components/` or a Django app, not only in pages), excluding `node_modules`, `.next`, `dist`, `build`, `staticfiles`, `.venv`, lock files and minified bundles. The paths in the commands below are starting points, not limits.

Search commands below use ripgrep (`rg`). If it is not installed, use the agent's built-in search tool or `grep -rn` with equivalent excludes.

## A. Location data

| # | Check | How | Fail when |
|---|---|---|---|
| A1 | One source of truth for locations | `rg -n -i "streetAddress\|addressLocality\|phone\|tel:" .` | The same address or phone is typed in more than one file |
| A2 | NAP identical everywhere | Collect every occurrence of name, address, phone; compare character by character (formatting of the phone may differ, digits may not) | Any digit, street name or suite differs between footer, contact page, location page, JSON-LD |
| A3 | Phone is clickable and international in markup | `rg -n "tel:"` | No `tel:` link on location pages, or JSON-LD `telephone` lacks country code |
| A4 | Hours present and consistent | Compare page text, JSON-LD `openingHoursSpecification`, and what the human says the GBP shows | Missing, or differs from GBP |

## B. Pages and URLs

| # | Check | How | Fail when |
|---|---|---|---|
| B1 | One indexable page per physical location | Next.js App Router: `app/**/[slug]/page.tsx`, `generateStaticParams`; Pages Router: `pages/**/[slug].tsx`, `getStaticPaths`; Vite: route list in the router file; Django: `urls.py` + view + template | Locations only listed on a single "contact" page, or behind a JS-only selector with no URL each |
| B2 | Location pages are not near-duplicates | Diff two location pages' rendered text (or template + data). Apply the unique-content test in `location-pages.md` | Only the city name/address changes between pages |
| B3 | City pages without a location are justified | For each "serve X city" page, ask: does the business serve customers there, and does the page say something only true there? | Pages for cities the business does not serve, or that only swap the city name (doorway risk) |
| B4 | Clean, stable URLs | Inspect slugs | Query-string locations (`?city=`), IDs instead of slugs, uppercase/accents mixed inconsistently, more than one URL per location |
| B5 | Location pages reachable by links | Search for links to each location slug from nav, footer, a locations index, and related service pages | A location page only reachable from the sitemap |

## C. Titles, meta, headings

| # | Check | How | Fail when |
|---|---|---|---|
| C1 | Unique `<title>` per page with service + place | Next App Router: `rg -n "export const metadata\|generateMetadata" .`; Pages Router / Vite: `rg -n "<title>\|<Head>\|Helmet" .`; Django: `rg -n "block title" .` | Same title on many pages, title lacks the city on a location page, or the title is set only in a root layout |
| C2 | Meta description per page | Same searches for `description` | Missing or identical across location pages |
| C3 | Exactly one H1 per page that names the service and place | `rg -n "<h1" .` | Zero or several H1s; H1 is the brand only on a location page |
| C4 | Language declared | `<html lang=` in `app/layout.tsx`, `index.html`, `base.html` | Missing or wrong (e.g. `en` on a Portuguese site) |

## D. Structured data

| # | Check | How | Fail when |
|---|---|---|---|
| D1 | JSON-LD present per location page | `rg -n "application/ld\+json" .` | Absent, or only on the home page with all locations merged into one object |
| D2 | Most specific type | Read `@type` | Generic `LocalBusiness` where a sub-type exists (`MedicalBusiness`, `MedicalClinic`, `Dentist`, `Restaurant`, `AutoRepair`...). Check [schema.org/LocalBusiness](https://schema.org/LocalBusiness) subtypes |
| D3 | Google-required properties | `name`, `address` (PostalAddress with as many sub-fields as possible) | Missing either |
| D4 | Google-recommended properties | `url` (the location's own URL), `telephone` (with country code), `geo` (lat/long, at least 5 decimals), `openingHoursSpecification`, `image`, `priceRange` (under 100 characters) | Missing ones are Medium findings; wrong values are High |
| D5 | Valid JSON and matches visible content | Parse the block; compare values with visible text | Parse error, or JSON-LD says something the page does not show |
| D6 | No self-serving ratings | `rg -n "aggregateRating\|\"review\"" .` | `aggregateRating`/`review` on the business's own LocalBusiness markup |
| D7 | Rendered on first response | Live fetch without JS (or check that the component is a Server Component / server template) | JSON-LD injected only after client-side JS |

Ask the human (or do it if you have web access) to validate one location URL in the [Rich Results Test](https://search.google.com/test/rich-results) and the [Schema Markup Validator](https://validator.schema.org/). Record results under "Live checks".

## E. Crawling and indexing

| # | Check | How | Fail when |
|---|---|---|---|
| E1 | robots.txt allows the location pages and points to the sitemap | Next: `app/robots.ts` or `public/robots.txt`; Vite: `public/robots.txt`; Django: a view or static file | `Disallow` covering location paths; no `Sitemap:` line |
| E2 | Sitemap lists every location URL with the canonical form | Next: `app/sitemap.ts`; others: generator or static file | Missing locations, non-canonical URLs, staging hosts |
| E3 | Canonical is self-referencing on each location page | `rg -n "canonical" .` | Missing, points to home, or relative URL built from the wrong host |
| E4 | No accidental noindex | `rg -n -i "noindex\|robots:" .` and live `X-Robots-Tag` header | `noindex` on production pages |
| E5 | hreflang only when there are real language/region variants | `rg -n "hreflang\|alternates" .` | Variants exist without hreflang, hreflang points to missing pages, or no return links |
| E6 | One host | Live: `http://`, `https://`, `www` and non-`www` all 301 to one host | Several hosts answer 200 |

## F. SPA-specific (Vite/React)

| # | Check | Fail when |
|---|---|---|
| F1 | Location content in first-response HTML | `index.html` is an empty `<div id="root">` and there is no prerender/SSG step for location routes |
| F2 | Per-route title/meta | Title set only in `index.html` |
| F3 | Real 404 | Unknown routes return 200 with the app shell (soft 404) and no `noindex` |

Fix options in order of preference: prerender the location routes at build time (static HTML per route), move to an SSR/SSG framework, or as a last resort keep client rendering and accept the risk (record it). Google can render JavaScript, but first-response HTML removes a dependency on the rendering queue and works for other crawlers.

## G. Mobile performance (field data first)

| # | Check | Fail when |
|---|---|---|
| G1 | LCP, INP, CLS at the 75th percentile on mobile | Above the "good" thresholds on [web.dev/articles/vitals](https://web.dev/articles/vitals) (LCP 2.5 s, INP 200 ms, CLS 0.1) |
| G2 | LCP element | The hero image is lazy-loaded, not sized, or served without modern format / responsive sizes |
| G3 | Map embeds | A map iframe loads on page load above the fold instead of on interaction or below the fold |

See `technical.md` for the fix order.

## H. Internal linking

| # | Check | Fail when |
|---|---|---|
| H1 | A locations index page links to every location | Missing |
| H2 | Service pages link to the locations that offer them, and location pages link back to their services | One-way or missing |
| H3 | Anchor text is descriptive ("Lab in Campinas") | "Click here", or the same anchor for every location |

## I. Measurement readiness

| # | Check | Fail when |
|---|---|---|
| I1 | Search Console property exists for the canonical host (ask the human) | Unknown or missing |
| I2 | Sitemap submitted in Search Console (ask) | Not submitted |
| I3 | Calls and direction clicks are measurable | No analytics event on `tel:` links and map/directions links (only if the project already uses analytics; do not add a tracker without the human's consent) |
