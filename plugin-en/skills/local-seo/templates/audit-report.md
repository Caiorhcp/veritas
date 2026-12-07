# Local SEO audit — <site> — <YYYY-MM-DD>

## Summary
<3–5 lines: biggest risks, what was fixed, what the human must do next. No ranking promises.>

## Facts used
| Location | Name | Address | Phone | Hours | Coordinates | Source of each fact |
|---|---|---|---|---|---|---|

## Facts missing
- <fact> — needed for <which fix> — ask <who>

## Stack
Framework: <Next.js 15 App Router / Vite 6 + React 19 / Django 5 templates>  Rendering: <SSG / SSR / CSR / server templates>
Location data source: <file or model, or "none — locations hard-coded in N files">

## Findings (ranked)
| # | Severity | Area | Evidence | Fix | Status |
|---|---|---|---|---|---|
| 1 | Critical | Indexing | `app/layout.tsx:12` sets `robots: { index: false }` globally | Remove; set per page only where needed | Fixed |

Areas: Location data, Pages, Metadata, Structured data, Crawling, SPA rendering, Performance, Internal links, Reviews, Measurement.

## Live checks
| URL | Status | Final URL | Title | H1 | Canonical | JSON-LD parses | NAP in first-response HTML |
|---|---|---|---|---|---|---|---|

Core Web Vitals (mobile, field data, source + date): LCP <x> s · INP <x> ms · CLS <x>

## Keyword map
<table from references/keywords.md>

## Changes made
| Date | Files | What changed | Checklist items now passing |
|---|---|---|---|

## For the human
- Google Business Profile checklist (one section per location)
- Reviews program
- Search Console steps

## 30-day plan
<from templates/plan-30-days.md>

## Not verified
- <item> — <why: no URL access, no Search Console data, needs login, etc.>
