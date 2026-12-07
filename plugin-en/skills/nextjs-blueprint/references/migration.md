# Migrating and refactoring

Change the structure while the app keeps shipping. Small moves, each one green, each one
reversible.

## 0. Baseline

1. Record versions (Next, React, ORM, auth) and the current deploy target.
2. Make `npm run build` pass. If it does not, fixing it is the first change.
3. List the routes and API endpoints in the tracker
   ([../templates/migration-tracker.md](../templates/migration-tracker.md)), ordered by
   risk: start with low-traffic, read-only pages; leave auth and payments for last.
4. Write characterization tests: a Playwright test per critical journey, and for each
   API endpoint you will move, a test that pins status codes and response shape as they
   are today (bugs included; fix them in separate changes).

Done when the tracker lists every route with an owner and the characterization suite
passes on the old code.

## 1. Upgrade Next.js first (if behind)

Upgrade one major at a time with the official codemod (`npx @next/codemod@latest upgrade`),
read the upgrade guide for each major, run the suite, ship. Do not combine an upgrade with
a router move.

## 2. Pages Router to App Router

Both routers run in one app; a path must exist in only one of them.

| Pages Router | App Router |
| ------------ | ---------- |
| `pages/_app.tsx`, `_document.tsx` | `app/layout.tsx` (root layout, `<html>` and `<body>`) |
| `getServerSideProps` | async Server Component reading data directly (behind `<Suspense>` when per request) |
| `getStaticProps` + `revalidate` | `"use cache"` + `cacheLife` (or segment config without Cache Components) |
| `getStaticPaths` | `generateStaticParams` |
| `pages/api/*` | `app/api/*/route.ts` for outside callers; Server Actions for the app's own forms |
| `next/head` | `metadata` / `generateMetadata` |
| `next/router` | `next/navigation` (`useRouter`, `usePathname`, `useSearchParams`) |
| `middleware.ts` | `proxy.ts` (Next 16) |

Per route: create the `app/` version, delete the `pages/` file in the same change, run
the suite, deploy, tick the tracker. Turn `cacheComponents` on only after every route is
in `app/` and passes; it changes how all of them render.

## 3. Untangling a messy codebase

Symptoms and the move that fixes each:

| Symptom | Move |
| ------- | ---- |
| SQL or ORM calls inside pages, components or API handlers | extract to `features/<x>/repository.ts`, unchanged; then call it |
| business rules inside handlers or components | extract to `service.ts` behind a test that pins current behavior |
| no validation at the boundary | add a Zod schema in `schema.ts`; parse in the service |
| auth checks scattered or missing | `lib/session.ts` with `requireUser()`; add it to every action and handler, grep to prove it |
| `useEffect` + `fetch` to the app's own API | Server Component reading the service; mutation through a Server Action |
| one giant `utils.ts` | move each function next to its only caller, or to `lib/` if shared |
| components with ten boolean props | split by `variant`, or into separate components (design-system.md) |
| env vars read everywhere | `src/env.ts` with Zod; replace `process.env.X` one by one |

Rules:
- One kind of move per pull request; refactors never change behavior in the same PR.
- Characterization tests before any extraction; the test passes before and after.
- Delete the old path as soon as nothing imports it (`grep` is the proof).
- If a move takes more than a day, it is too big: split it.

## 4. Data and schema changes

Expand, migrate, contract: add the new column or table, write to both, backfill, read
from the new one, then drop the old one in a later release. Each step is its own
migration and its own deploy.

## Report

At the end of each session: rows ticked, rows left, tests added, anything found and
deliberately not fixed (with a reason).
