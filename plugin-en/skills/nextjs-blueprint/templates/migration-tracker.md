# Migration tracker: <project>

Goal: <e.g. Pages Router to App Router, and pages/api logic into features/>
Started: YYYY-MM-DD · Owner: <name> · Rule: main stays deployable after every row.

## Baseline (fill before the first change)

- [ ] Next.js version: ____ → target ____ ; React ____ → ____
- [ ] `npm run build` passes on main (time: ____)
- [ ] Characterization tests cover every route below marked "critical"
- [ ] Error and latency numbers recorded (source: ____)

## Routes

| Route | Old file | Critical | Char. tests | New file | Data moved to service | Deployed | Old file deleted |
| ----- | -------- | -------- | ----------- | -------- | --------------------- | -------- | ---------------- |
| /     | pages/index.tsx | yes | [ ] | app/page.tsx | [ ] | [ ] | [ ] |
|       |          |          | [ ]         |          | [ ]                   | [ ]      | [ ]              |

## API endpoints

| Endpoint | Old file | Callers | Becomes | Char. tests | Deployed | Old file deleted |
| -------- | -------- | ------- | ------- | ----------- | -------- | ---------------- |
| POST /api/… | pages/api/… | web form | Server Action / Route Handler | [ ] | [ ] | [ ] |

## Cross-cutting

- [ ] `_app.tsx` / `_document.tsx` → `app/layout.tsx` (fonts, providers, global CSS)
- [ ] `getServerSideProps` / `getStaticProps` usages: ____ left
- [ ] `next/router` imports: ____ left (→ `next/navigation`)
- [ ] `middleware.ts` → `proxy.ts`
- [ ] Env vars validated in `src/env.ts`
- [ ] Old folders deleted: `pages/`, `lib/legacy/`

## Log

| Date | Change | PR | Result / incident |
| ---- | ------ | -- | ----------------- |
