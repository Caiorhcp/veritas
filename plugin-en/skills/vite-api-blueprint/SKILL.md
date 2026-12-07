---
name: vite-api-blueprint
description: Use when creating, structuring, reviewing or migrating a production React SPA (Vite, TypeScript, Tailwind v4) with a separate API - a new monorepo from scratch, a shared Zod schema package, Bun + Hono + Drizzle (or NestJS) API layers route/service/repository, cookie sessions or JWT with refresh, CSRF and CORS, Postgres migrations, env validation, error model, logging, rate limiting, OpenAPI, TanStack Query, Zustand, React Hook Form, Vitest, bun test and Playwright, GitHub Actions, static SPA on a CDN and the API in Docker, README and runbook; a design system with tokens, dark mode and atomic design; architecture decisions and ADRs (SPA + API vs full-stack, Hono vs NestJS, REST vs RPC, auth, multi-tenancy, jobs, uploads); or moving Create React App to Vite, splitting fat components into layers and typing an untyped API.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: en
  summary: Build, design, decide and migrate a Vite + React SPA with a Bun/Hono or NestJS API from one tested monorepo blueprint - shared Zod contract, cookie sessions, Drizzle, OpenAPI, CI, Docker, design tokens and ADRs.
  tags:
  - vite
  - react
  - spa
  - typescript
  - bun
  - hono
  - nestjs
  - drizzle
  - postgres
  - zod
  - monorepo
  - tanstack-query
  - zustand
  - tailwind
  - design-system
  - atomic-design
  - vitest
  - playwright
  - github-actions
  - docker
  - openapi
  - adr
  - migration
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Vite + React + API Production Blueprint

One skill, four modes. Pick the mode from the request, then follow only its section:

| The person wants to… | Mode |
| -------------------- | ---- |
| start a new SPA + API, or bring one up to production grade | [1. Build](#mode-1-build) |
| create or fix tokens, components, dark mode, a11y | [2. Design system](#mode-2-design-system) |
| choose between options, or record a choice | [3. Decide](#mode-3-decide) |
| leave CRA, untangle fat components, type an untyped API | [4. Migrate](#mode-4-migrate) |

The starter was run on 2026-12-02 with **Bun 1.4, Hono 4.13, Drizzle ORM 0.45, Zod 4.6,
Vite 8.4, React 19.3, React Router 8.5, TanStack Query 5, Tailwind 4.3, TypeScript 7 and
Postgres 18**. What was run, what was only read, and what was not checked:
[verified-facts.md](references/verified-facts.md).

## Before any mode: read the project

1. Read the root `package.json` (workspaces? which package manager lockfile?) and each app's
   `package.json`. Note the installed majors of the libraries in the table below.
2. Find the API style: Hono, NestJS, Express, or "the SPA calls third-party APIs only".
3. Find where types for API payloads live today: shared package, copied interfaces, or none.
4. In an existing project, its conventions win for code you touch; this blueprint is the
   target you move towards, one change at a time (Mode 4).

Done when you can state: runtime and package manager, API framework, ORM, auth mechanism,
where the API contract lives, which test runners exist.

## The stack and why

| Concern | Choice | Why | Pick the alternative when |
| ------- | ------ | --- | ------------------------- |
| Shape | SPA + separate API | the UI is behind a login, SEO does not matter, the API has (or will have) other clients | public pages need SEO or first paint matters: full-stack framework ([decisions](references/decisions.md#spa--api-or-full-stack)) |
| Workspace | Bun workspaces, one `bun.lock` | the API already needs Bun; one tool installs, runs scripts, tests and bundles | Node-only API (NestJS): pnpm workspaces, same layout |
| Contract | `packages/shared`: Zod schemas, exported as TS source | one schema gives the SPA form validation, the API input check, response parsing and OpenAPI | a public API with many consumers: publish an OpenAPI-generated client too |
| API | Bun + Hono + Drizzle + `postgres` | small, typed, fast tests through `app.request()`, SQL you can read | a large team that wants modules, DI and decorators: [NestJS](references/nestjs-alternative.md) |
| Auth | opaque session id in an httpOnly cookie, hashed in Postgres | revocable, nothing readable by JS, no refresh dance | mobile or third-party clients: short JWT + rotating refresh ([api-and-auth](references/api-and-auth.md#jwt-and-refresh-instead)) |
| SPA data | TanStack Query for server state, Zustand only for client state | caching, retries and invalidation for free; global stores stay tiny | - |
| Forms | React Hook Form + `zodResolver(sharedSchema)` | the same rule runs in the browser and in the API | - |
| UI | Tailwind v4 tokens + atomic levels | tokens in CSS, light and dark from one declaration | - |
| Quality | Biome, `tsc`, `bun test` (API), Vitest (SPA), Playwright | Biome replaces ESLint + Prettier; Vitest reuses the Vite config | - |

## Architecture (all modes)

```
apps/web/src/
  routes/AppRoutes.tsx       every route; lazy chunks for signed-in pages
  pages/                     one file per route, composition only
  features/<x>/api.ts        query + mutation hooks calling api(path, sharedSchema)
  features/<x>/*.tsx         feature organisms (forms, lists)
  components/atoms|molecules|templates/   domain-free UI
  api/client.ts              fetch wrapper: credentials, error model, response parsing
  store/                     Zustand, client-only state
apps/api/src/
  modules/<x>/routes.ts      HTTP only: validate → call service → status code
  modules/<x>/service.ts     rules; receives userId, maps rows to the shared contract
  modules/<x>/repository.ts  Drizzle only; every query scoped by owner or tenant
  lib/                       errors, validate, rate-limit, logger, openapi
  db/                        schema, client, migrate;  app.ts, env.ts, index.ts
packages/shared/src/         Zod schemas + inferred types + error codes
```

Dependency rule: `web → shared ← api`; inside the API `routes → service → repository → db`.
Nothing imports upward or across modules. Full rules: [architecture.md](references/architecture.md).

## Mode 1: Build

Start from [templates/starter/](templates/starter/), a complete monorepo verified with lint,
typecheck, 18 unit and integration tests on a real Postgres, both production builds, the
bundled migrator and a smoke run of the bundled API. Copy it, rename `@acme/*`, and replace
the `projects` module with the real domain. Each step ends on a check you run.

1. **Scaffold.** Copy `templates/starter/`, `bun install`. Done: `bun run lint` and
   `bun run typecheck` exit 0.
2. **Contract first.** For each resource, write its input and output schemas in
   `packages/shared/src/`. Done: the shared tests cover every refinement (trim, min, enum).
3. **Env.** Copy both `.env.example` files. The API parses `process.env` in `src/env.ts`;
   the SPA parses `import.meta.env` in `src/env.ts`. Done: removing `DATABASE_URL` makes
   `bun run --cwd apps/api dev` fail with a Zod message naming it.
4. **Database.** Tables in `apps/api/src/db/schema.ts` (snake_case columns, uuidv7 ids,
   timestamps with time zone), `db:generate -- --name <x>`, read the SQL, `db:migrate`.
   Done: the migration is committed and applies on an empty database.
5. **Auth.** Keep `modules/auth` (session cookie, hashed session ids, Argon2id passwords,
   rate-limited sign-in) and `features/auth` (`useMe`, `RequireAuth`). CSRF and CORS:
   [api-and-auth.md](references/api-and-auth.md#csrf-and-cors). Done: the auth tests pass,
   including cross-site form post → 403 and the 11th sign-in → 429.
6. **First module.** `routes.ts` → `service.ts` → `repository.ts`, with `requireUser` on the
   router and the owner id in every query. Done: an integration test proves a second user
   gets 404 on read, update and delete of the first user's rows.
7. **Errors and logging.** Expected failures throw `AppError` (code from the shared list);
   `app.onError` renders `{ error: { code, message, requestId, details? } }`; one JSON log
   line per request. Done: a forced exception returns 500 with a `requestId` that appears in
   the log line, and no stack trace reaches the client.
8. **OpenAPI.** Add the routes to `lib/openapi.ts` (schemas come from `z.toJSONSchema`).
   Done: `test/openapi.test.ts` passes, so no route is undocumented.
9. **SPA feature.** `features/<x>/api.ts` hooks call `api(path, schema)`; mutations
   invalidate the query key; forms use `zodResolver(sharedSchema)`. Guide: [spa.md](references/spa.md).
   Done: loading, empty, error and success states all render; the Vitest suite passes.
10. **Tests.** Unit (shared, client), integration (API through `app.request()` on a real
    Postgres), e2e (Playwright on the built SPA). [testing-ci-deploy.md](references/testing-ci-deploy.md).
    Done: `bun run test` passes; `bun run --cwd apps/web e2e` passes against a migrated DB.
11. **CI.** Keep `.github/workflows/ci.yml` (lint, typecheck, tests on a Postgres service,
    builds, migration drift check, e2e). Done: the workflow passes on a pull request.
12. **Deploy.** SPA: `apps/web/dist` to a CDN with SPA fallback and immutable assets. API:
    `apps/api/Dockerfile` (bundle only, non-root), migrations as a release step before
    traffic. Done: `/health` returns 200 on the deployed API and sign-in works from the
    deployed SPA.
13. **Hand-off.** Update `README.md` (run, scripts, layout) and its runbook (deploy, health,
    logs, rollback, secret rotation, first incident). Done: someone new runs the app from
    the README alone.

Report at the end: the commands you ran and their exit codes. A step without its check run
is reported as not done.

## Mode 2: Design system

Read [design-system.md](references/design-system.md) and follow its steps: tokens first
(color roles on a 60-30-10 budget, type scale, 4px spacing, radii, light and dark with
`light-dark()`) in `apps/web/src/index.css`, then atoms → molecules → organisms → templates
→ pages, each with its accessibility contract. The starter's `index.css`, `atoms/`,
`molecules/` and `templates/AppShell.tsx` are the reference implementation.

Done when: no component holds a raw color, font size or arbitrary spacing; every
interactive atom has a visible focus style and a 44px target; the checklist at the end of
design-system.md is ticked; screenshots of the key pages exist in light and dark.

## Mode 3: Decide

For questions like "Hono or NestJS?", "should the SPA become Next.js?" or "how do we do
multi-tenancy?":

1. Read the matching section of [decisions.md](references/decisions.md).
2. Write down the forces with numbers (users, tenants, clients of the API, team, deadline).
3. Compare at least two options plus "do nothing" on cost to build, run and undo.
4. Recommend one, and name the signal that would make you revisit it.
5. Record it with [templates/adr-template.md](templates/adr-template.md) as
   `docs/adr/NNNN-<slug>.md`.

Done when the ADR names the decision, the rejected options with reasons, the consequences
and a revisit trigger. Decisions that change cost or data handling are proposed to the
person, not applied silently.

## Mode 4: Migrate

Read [migration.md](references/migration.md). The shape of every migration:

1. Baseline: versions, a green build, and characterization tests that pin today's
   behavior of what you will touch (copy [templates/migration-tracker.md](templates/migration-tracker.md)).
2. One screen, one endpoint or one component per change. Old and new paths coexist.
3. After each move: the characterization tests pass, the app deploys, the tracker row is
   ticked. Then delete the old code.
4. Move fetch calls out of components into `features/<x>/api.ts`, and payload types into
   `packages/shared`, only behind a passing test.

Done when the tracker has no open rows, `react-scripts` (or the old path) is gone, and the
characterization tests still pass.

## Gotchas found while testing this blueprint

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| `biome migrate` leaves `"preset": "none"` and lint silently checks nothing | Biome 2.6 replaced `"recommended": true` | set `"linter": { "rules": { "preset": "recommended" } }` |
| Biome: "Tailwind-specific syntax is disabled" on `@theme` | CSS parser default | `"css": { "parser": { "tailwindDirectives": true } }` |
| `'body' is of type 'unknown'` on `await res.json()` in tests | Bun's `Response.json()` returns `unknown` | parse with the shared schema; it also tests the contract |
| sign-up returns 429 in unrelated tests | the in-memory limiter is module-level and keyed by IP | tests send a random `x-forwarded-for`; the limit test uses a fixed one |
| `light-dark()` missing from the built CSS | Lightning CSS lowers it to `--lightningcss-light/dark` variables | expected; the `color-scheme` rules drive it, `data-theme` still works |
| `__Host-` cookie throws in development | the prefix requires `Secure` | the starter uses the prefix only when `NODE_ENV=production` |
| `zValidator` failures return a body the SPA cannot parse | the library's default 400 shape | `lib/validate.ts` wraps it and throws `AppError("VALIDATION", 422)` |
