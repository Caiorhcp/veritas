# Technical local SEO

## Sitemap and robots

- The sitemap lists every canonical, indexable URL: home, locations index, each location, each service page. Generate it from the same location data source as the pages so a new location appears automatically.
- Use absolute URLs on the canonical host. Leave out redirects, `noindex` pages, filters and staging hosts.
- `robots.txt` allows the location and service paths and ends with `Sitemap: https://<host>/sitemap.xml`.
- `robots.txt` controls crawling, not indexing. To keep a page out of the index, use `noindex` and let it be crawled ([Google: robots.txt intro](https://developers.google.com/search/docs/crawling-indexing/robots/intro)).

## Canonical

- Every location page has a self-referencing absolute canonical.
- Variants of the same page (tracking parameters, trailing slash, `www`) canonicalize to one URL, and the server redirects the obvious ones (HTTP → HTTPS, `www` ↔ apex) with 301.
- Never canonicalize all location pages to the home page; that asks Google to drop them.

## hreflang (only when relevant)

Use hreflang only when the same page exists in several languages or for several regions (for example `pt-BR` and `es-AR` versions of a location page). A single-language, single-country site does not need it.

- Each variant lists all variants including itself, and each target links back (return links).
- Optionally add `x-default` for the language selector or fallback page.
- Language codes are ISO 639-1, optional region ISO 3166-1 alpha-2 (`pt-BR`, not `pt-br-sp`). See [Google: localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions).

## Mobile Core Web Vitals: what to fix first

Thresholds for "good" at the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 ([web.dev/articles/vitals](https://web.dev/articles/vitals)). Prefer field data (PageSpeed Insights "Discover what your real users are experiencing", or the Search Console Core Web Vitals report); lab data only guides debugging.

Typical local-site culprits, in the order to check them:

1. **Hero image is the LCP element and loads late**: Next.js `next/image` with `priority` (or `preload` in newer versions; check the installed version's docs) and correct `sizes`; plain React/Django: `<img fetchpriority="high">`, explicit `width`/`height`, responsive `srcset`, AVIF/WebP, never `loading="lazy"` on it.
2. **Map iframes above the fold**: replace with a static image or a link "Get directions" that opens Maps; load the iframe on click or below the fold with `loading="lazy"`.
3. **Third-party widgets** (chat, booking, review carousels, tag managers): defer or load after interaction; each one is an INP and main-thread cost.
4. **Web fonts causing layout shift**: `font-display: swap` plus metric-compatible fallback, or `next/font`.
5. **Cookie banners and sticky bars** shifting content: reserve space or overlay without pushing layout.

## Search Console setup (the human does this; you write the steps)

1. Add a **Domain property** (covers all hosts and protocols; verified by a DNS TXT record) or, if DNS access is not possible, a **URL-prefix property** for the canonical host (verifiable by HTML tag, which you can add to the code).
   - Next.js App Router: `export const metadata = { verification: { google: '<token>' } }` in the root layout.
   - Vite: `<meta name="google-site-verification" content="<token>">` in `index.html`.
   - Django: the same meta tag in `base.html`.
2. Submit the sitemap URL in **Sitemaps**.
3. Run **URL Inspection** on each location page; request indexing for new or changed ones.
4. Give the agent read access to exports, or paste the data: you cannot log in.

## What to monitor

| Report | What to look at | Cadence |
|---|---|---|
| Performance → Search results | Impressions, clicks, average position for each primary query in the keyword map; filter by page | Weekly |
| Page indexing | Location pages "Indexed"; investigate any in "Crawled – currently not indexed" or "Duplicate, Google chose different canonical" | Weekly in the first month, then monthly |
| Core Web Vitals (mobile) | Groups of URLs failing LCP/INP/CLS | Monthly |
| Enhancements / rich results | Errors on structured data types detected | After each deploy that touches JSON-LD |
| GBP Performance (human) | Searches, calls, direction requests, website clicks per location | Monthly |

## Measuring after a change

1. Write down the change date and the URLs touched (in the report's "Changes made").
2. Compare equal windows before and after (28 days vs 28 days is a common choice), aligned by weekday, starting the "after" window a few days after deploy so Google has time to recrawl. Check URL Inspection to confirm the new version was crawled.
3. Compare per query and per page, not site totals; a new location page can add impressions that hide a drop elsewhere.
4. Note confounders: seasonality, holidays, ad campaigns, GBP changes, competitor openings, Google updates listed on the [Search Status Dashboard](https://status.search.google.com/).
5. Report deltas with the caveat. "Position for 'laboratório Cambuí' went from 14 to 6 in the 28 days after the change; GBP hours were also updated in that period" is an honest result.
