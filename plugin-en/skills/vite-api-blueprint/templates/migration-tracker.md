# Migration tracker: <project>

Goal: <e.g. CRA to Vite; fetch in components to TanStack Query; untyped API to shared schemas>
Started: YYYY-MM-DD · Owner: <name> · Rule: main stays deployable after every row.

## Baseline (fill before the first change)

- [ ] Versions: React ____ · bundler ____ · router ____ · TypeScript ____ · API framework ____
- [ ] Build passes on main (time: ____ ; initial JS: ____ kB gzip)
- [ ] Characterization tests cover every screen and endpoint marked critical below
- [ ] Error rate and p95 latency recorded (source: ____)

## Build tooling (CRA → Vite)

- [ ] `index.html` at the root, `%PUBLIC_URL%` removed
- [ ] `REACT_APP_*` → `VITE_*` (left: ____), `src/env.ts` validates them
- [ ] proxy moved to `server.proxy`
- [ ] SVG components, JSX file extensions fixed
- [ ] Jest → Vitest (suites left: ____)
- [ ] `react-scripts` removed

## Screens

| Screen | Component | Critical | Char. test | Fetch → query hook | Form → RHF + Zod | Split into atoms/organisms | Deployed | Old code deleted |
| ------ | --------- | -------- | ---------- | ------------------ | ---------------- | -------------------------- | -------- | ---------------- |
| /projects | ProjectsPage.jsx | yes | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Endpoints

| Endpoint | Callers | Schema in shared | SPA parses it | API validates it | Error shape | In OpenAPI | Ownership test |
| -------- | ------- | ---------------- | ------------- | ---------------- | ----------- | ---------- | -------------- |
| GET /projects | ProjectsPage | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Log

| Date | Change | PR | Result / incident |
| ---- | ------ | -- | ----------------- |
