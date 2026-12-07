---
name: local-seo
description: Audits and fixes local SEO for businesses with one or many locations on Next.js, Vite/React SPA or Django-template sites. Use when someone asks to rank in a city or region, appear in "near me" or "service + city" searches, create or fix location/city pages, add LocalBusiness or MedicalBusiness JSON-LD, check NAP consistency, prepare a Google Business Profile checklist, set up Search Console, or plan and measure local SEO work.
license: MIT
metadata:
  escopo: specialist
  author: Caio Gonçalves
  language: en
  summary: Agent-run local SEO audit and fix method for multi-location businesses, with ranked findings, per-stack templates and a 30-day plan.
  tags:
  - seo
  - local-seo
  - nextjs
  - react
  - django
  - structured-data
  - google-business-profile
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Local SEO

You audit a site's local SEO, fix what lives in the code, and hand the human a checklist for what lives outside it (Google Business Profile, reviews, Search Console access). Every finding you report is backed by evidence you saw: a file and line, a response header, a rendered tag. The author used this method on a regional lab network's site that reached #1 on Google for its main regional query; results always depend on competition, the market and the business's real presence, so you never promise rankings.

## Scope

| In scope | Out of scope |
|---|---|
| Next.js (App Router and Pages Router), Vite + React SPA, Django server-rendered templates | WordPress and other CMSs (say so, and offer only the GBP checklist and the plan) |
| On-page: titles, meta, H1, location pages, internal links, JSON-LD | Link buying, private blog networks, review gating, fake listings |
| Technical: sitemap, robots, canonical, hreflang, mobile Core Web Vitals | Logging into Google Business Profile or Search Console (you cannot; the human does it) |

## Inputs you need before changing anything

Collect these from the human or from the codebase. Write each one down in the report under "Facts used". Never invent a fact.

1. **Locations**: for each one, the exact business name, street address, postal code, city, region, country, phone with country code, opening hours, coordinates (5+ decimal places), and the URL of its page if one exists.
2. **Services** offered per location (they differ more often than people think).
3. **Target cities/regions** and the primary language(s) of the audience.
4. **Live URL** of the production site, and whether you may fetch it.
5. **Access**: does the human have Search Console and Business Profile access? You only produce checklists for those.

How to treat each fact, field by field:

- **Confirmed** (the human stated it, or it is identical everywhere in the code and the human did not contradict it): use it; record its source.
- **Conflicting** (two sources disagree): use the one the human confirms; until then, leave that field out of markup and list it under "Facts missing".
- **Missing** (postal code, hours, coordinates...): omit only that property from markup and page text; keep the rest. Never write placeholders into production markup.
- **Central vs. per-location phone**: if the business gives only a central number, show it labeled as the central line and use it in each location's JSON-LD only if the human confirms calls to it reach that location; otherwise leave `telephone` out for that location and ask.

## Workflow

Run the steps in order. Each step ends on its completion criterion.

### 1. Detect the stack and the location model

- Identify the framework from `package.json`, `next.config.*`, `vite.config.*`, `manage.py`, `settings.py`.
- Find where locations live: a data file, a CMS fetch, a Django model, or hard-coded JSX. Search before opening: `rg -n -i "address|phone|tel:|streetAddress|zip|postal" --glob '!node_modules' --glob '!*.lock'`.
- Done when you can name the single source of truth for location data, or record that there is none (that is itself a finding).

### 2. Audit the codebase

Work through `references/audit-checklist.md` item by item. It lists, per check, what to search for in each stack and what counts as pass or fail. Done when every checklist item has a status: pass, fail (with evidence), or not applicable (with the reason).

### 3. Audit the live site (when a URL is available)

For the home page and every location page, fetch the HTML as a crawler sees it on first response (no JavaScript execution) and record: status code, final URL after redirects, `<title>`, meta description, canonical, robots meta, H1 count and text, JSON-LD blocks (parse them; report JSON errors), hreflang links, and whether the NAP text appears in the HTML. Then fetch `/robots.txt` and the sitemap(s) it lists. For an SPA, compare the first-response HTML with what the code renders after hydration; content that only exists after JavaScript runs is a finding (see the SPA section of the checklist).

Ask the human to run [PageSpeed Insights](https://pagespeed.web.dev/) on the home page and one location page (mobile) and paste the field data, or run it yourself if you have web access.

Done when every location URL has a row in the live-check table. Without site access, each row says "not verified" in every column it could not check; never fill a live column with expected values.

### 4. Rank the findings

Assign a severity to each finding and sort: Critical, High, Medium, Low.

- **Critical**: blocks indexing, misstates the business, or breaks a Google policy (noindex on location pages, robots disallow, canonical pointing elsewhere, wrong phone/address, location content only rendered client-side with no prerender, review incentives or review gating anywhere in the site).
- **High**: weakens the main local signals or risks a manual action (no page per location, near-duplicate or doorway city pages, missing or invalid LocalBusiness JSON-LD, self-serving `aggregateRating`/`review` markup, NAP mismatch between pages or with GBP, generic titles shared by many pages).
- **Medium**: missed opportunity (weak internal links, hours missing from markup, location missing from sitemap, poor mobile LCP/INP/CLS).
- **Low**: polish (meta description length, image alt text, breadcrumb markup).

Within a severity, put first the fix that touches the most location pages.

### 5. Fix what lives in the code

Apply fixes in severity order, smallest correct change first. Use the templates; adapt them to the project's conventions instead of pasting blindly:

| Need | Template |
|---|---|
| JSON-LD per location | `templates/structured-data.md` (Next.js, Vite/React, Django) |
| Title, meta, canonical, hreflang, sitemap, robots | `templates/metadata.md` |
| Location page layout and content brief | `templates/location-page.md` |

Rules for every fix:

- Keep one source of truth for location data and derive page text, JSON-LD and sitemap entries from it, so NAP cannot drift.
- Each location page carries content that is true only for that location (see `references/location-pages.md`). If you cannot get real local facts, build the page skeleton with clearly marked `TODO(human)` blocks and report it; never fill it with spun or templated filler.
- Keep existing URLs that already work; adopt the project's own path and slug conventions (`/unidades/cambui` stays) and the site's language for all visible text. Template paths like `/locations/` are examples.
- Removing a doorway or unserved-city page: 301 it to the most relevant real page if it has links or traffic, otherwise let it return 404; drop it from the sitemap either way.
- A real storefront's page that is thin stays indexable; fill what you can and mark the rest `TODO(human)`. `noindex` is only for pages without a real presence behind them.
- After each fix, re-run the matching checklist item and record the new status.

Done when every Critical and High finding in the code is fixed or explicitly deferred with a reason, and the project builds (`npm run build` or `python manage.py check`). If you cannot build (no dependencies installed, no permission), record "build not verified" under "Not verified" with the reason and make the build the first task of week 1.

### 6. Hand over the off-site checklist

Produce the Google Business Profile and reviews checklist from `references/gbp-and-reviews.md`, filled with this business's facts. The human executes it. Done when every location has its own checklist section.

### 7. Write the 30-day plan and the measurement baseline

Fill `templates/plan-30-days.md`. Use `references/keywords.md` to choose the target query per page and `references/technical.md` for Search Console setup and what to monitor. Record the baseline (impressions, clicks and average position per target query from Search Console if the human shares it; otherwise "baseline pending: Search Console access"). Done when every week of the plan has an owner (agent or human) and a check.

## Report format

Write the report in the conversation, or to `docs/seo/local-seo-audit-YYYY-MM-DD.md` if the human asks for a file. `templates/audit-report.md` is the format; its sections are: Summary, Facts used, Facts missing, Stack, Findings (ranked: # / Severity / Area / Evidence / Fix / Status), Live checks, Keyword map, Changes made, For the human, 30-day plan, Not verified.

"Not verified" lists everything you could not check and why. A short honest list beats a long confident one.

## Policy guardrails

These come from Google's own policies; link the human to them when relevant.

- **Doorway pages**: Google's spam policies list "multiple domain names or pages targeted at specific regions or cities that funnel users to one page" and "substantially similar pages" as doorway abuse ([spam policies](https://developers.google.com/search/docs/essentials/spam-policies)). Create a city page only where the business actually serves that city and has something specific to say about it.
- **Reviews**: Google Maps prohibits incentives for reviews, selectively asking only happy customers (review gating) and conflict-of-interest reviews ([Maps content policy](https://support.google.com/contributionpolicy/answer/7400114)). Ask every customer the same neutral way.
- **Self-serving review markup**: Google's review snippet guidelines allow review markup on LocalBusiness only for sites that capture reviews about *other* businesses ([review snippet guidelines](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)). Leave `aggregateRating` off the business's own pages.
- **Business name**: the GBP name is the real-world name only; adding cities or keywords to it can get the profile suspended ([GBP guidelines](https://support.google.com/business/answer/3038177)).

## Reference files

Load each only when its step needs it.

- `references/audit-checklist.md` — every check with search commands per stack and pass/fail rules (step 2).
- `references/location-pages.md` — the unique-content test, page anatomy, single vs. many locations, service-area businesses (step 5).
- `references/keywords.md` — keyword research by service and city without paid tools, mapping queries to pages (step 7).
- `references/technical.md` — sitemap, robots, canonical, hreflang, mobile Core Web Vitals priorities, Search Console setup and monitoring, measuring after changes (steps 3, 5, 7).
- `references/gbp-and-reviews.md` — Business Profile checklist and a reviews program within Google's rules (step 6).
- `templates/` — structured data, metadata, location page, audit report, 30-day plan.

Part of Veritas (free, MIT): https://github.com/Caiorhcp/veritas.
