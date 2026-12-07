# Keyword research by service and city

Goal: one primary query per page, chosen from evidence, and a map of which page answers which query. No paid tool is required; use one if the human has it.

## 1. Build the seed grid

Rows are services (in the customer's words, not internal jargon), columns are places. Each cell becomes a candidate query.

| Pattern | Example (EN) | Example (PT-BR) |
|---|---|---|
| service + city | blood test Campinas | exame de sangue Campinas |
| service + neighborhood | blood test Cambuí | exame de sangue Cambuí |
| category + city | clinical laboratory Campinas | laboratório de análises clínicas Campinas |
| service + "near me" | blood test near me | exame de sangue perto de mim |
| brand + city | <Brand> Campinas | <Marca> Campinas |
| intent modifiers | open Saturday, at home, same day results, accepts <insurance> | aberto sábado, coleta domiciliar, resultado no mesmo dia, aceita <convênio> |

"Near me" queries do not need the phrase "near me" on the page; Google resolves them from the searcher's location and the business's location signals (GBP, address on the site, structured data). Write naturally; do not stuff "near me" into titles.

## 2. Collect evidence (free sources)

1. **Search Console** (best source, when the site has history): Performance → Queries, filter by page or by a city name. Export queries with impressions; these are proven demand.
2. **Google autocomplete and "People also ask"**: the human types the seed in a private window from the target city, or you use them if you have web access. Note the suggestions verbatim.
3. **The GBP "Performance" view** (the human opens it): searches that showed the profile.
4. **Call logs, WhatsApp and front-desk questions**: how customers phrase the service.
5. **Competitor pages that rank in the local pack** for the seed: read their titles and H1s to see which phrasing Google associates with the intent. Do not copy their text.

If you have no data source at all, mark volumes as "unknown" and choose by intent and relevance. Never invent search volumes.

## 3. Choose and map

For each page, pick:

- **Primary query**: the highest-intent query this page can fully satisfy (usually service + place).
- **Secondary queries**: 2–4 close variants (neighborhood, synonym, modifier) answered on the same page.

Rules:

- One primary query per page. If two pages share a primary query, they compete; merge them or differentiate.
- A city where the business has no presence and no service gets no page.
- Service-intent queries ("vaccine Campinas") map to the location page if one location; to a service page that lists locations if many.

## Output: keyword map

The row below is a format example, not real data.

| Page URL | Primary query | Secondary queries | Evidence (source) | Current position / impressions |
|---|---|---|---|---|
| /locations/campinas-cambui | laboratório Cambuí Campinas | exame de sangue Cambuí; laboratório aberto sábado Campinas | GSC export 2026-11; autocomplete | 14 / 320 per month |

Put this table in the audit report and reuse it in the 30-day plan.
