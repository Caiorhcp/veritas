---
name: nextjs-blueprint
description: Use when creating, structuring, reviewing or migrating a production Next.js App Router app - a new project from scratch, folder layers, auth (Better Auth), Postgres with Drizzle and migrations, Zod validation, Server Actions vs Route Handlers, Cache Components caching and revalidation, env validation, security headers, SEO metadata, i18n, Vitest and Playwright, GitHub Actions CI, Vercel or Docker deploy, README and runbook; a design system with tokens, Tailwind v4, dark mode and atomic design; architecture decisions and ADRs (rendering, multi-tenancy, jobs, cron, uploads, monolith vs separate API); or moving Pages Router to App Router and untangling a messy codebase.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: en
  summary: Build, design, decide and migrate production Next.js apps with one tested blueprint - layered features, Better Auth, Drizzle, Cache Components, CI, Docker, design tokens and ADRs.
  tags:
  - nextjs
  - app-router
  - react
  - typescript
  - better-auth
  - drizzle
  - postgres
  - zod
  - tailwind
  - design-system
  - atomic-design
  - vitest
  - playwright
  - github-actions
  - docker
  - vercel
  - adr
  - migration
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Next.js Production Blueprint

One skill, four modes. Pick the mode from the request, then follow only its section:

| The person wants to… | Mode |
| -------------------- | ---- |
| start a new app, or bring an app up to production grade | [1. Build](#mode-1-build) |
| create or fix tokens, components, dark mode, a11y | [2. Design system](#mode-2-design-system) |
| choose between options, or record a choice | [3. Decide](#mode-3-decide) |
| move off Pages Router, or untangle a messy codebase | [4. Migrate](#mode-4-migrate) |

Every claim about APIs here was checked against the official docs on 2026-11-30 for
**Next.js 16.4**, Better Auth 1.7, Drizzle ORM 0.45, Zod 4, Tailwind 4.3, Vitest 5 and
Playwright 1.65. Sources and the few unverified points: [verified-facts.md](references/verified-facts.md).

## Before any mode: read the project

1. Read `package.json` and `node_modules/next/package.json`. Note the installed majors.
2. If Next.js is not 16.x, read the version notes in
   [verified-facts.md](references/verified-facts.md#other-versions) before writing code.
   The docs for the installed version ship inside `node_modules/next/dist/docs/`;
   they win over this skill when they disagree.
3. Read `next.config.*`. Whether `cacheComponents` is on changes every caching rule.
4. In an existing project, its conventions win for code you touch; this blueprint is the
   target you move towards, one change at a time (Mode 4).

Done when you can state: Next major, router (app/pages/both), `cacheComponents` on/off,
ORM, auth library, test runners present.

## The stack and why

| Concern | Choice | Why | Pick the alternative when |
| ------- | ------ | --- | ------------------------- |
| Framework | Next.js 16, App Router, `src/` | Server Components and Server Actions remove most API glue | the app is a pure SPA behind a login with a separate API ([decisions](references/decisions.md#when-nextjs-fits)) |
| Auth | Better Auth + Drizzle adapter | runs in your app and your database, email/password plus OAuth plugins, documented Next 16 `proxy.ts` support | you need enterprise SSO today: a hosted provider |
| Database | Postgres + Drizzle ORM, SQL migrations committed | schema in TypeScript, SQL you can read, no generator step at build time, tests on in-process Postgres (PGlite) | the team already runs Prisma well: keep it, the layers stay the same |
| Validation | Zod 4 at every boundary | one schema gives the type and the runtime check | — |
| UI | Tailwind v4 tokens + atomic levels | tokens live in CSS, components stay plain | — |
| Tests | Vitest (unit + service on PGlite), Playwright (e2e) | fast, no Docker needed for unit tests | — |

## Architecture (all modes)

```
src/
  app/                    routes only: page, layout, route.ts, metadata files
  features/<feature>/
    schema.ts             Zod input schemas and types (the boundary contract)
    service.ts            business rules; receives userId, never reads headers
    repository.ts         Drizzle queries only; every query scoped by owner/tenant
    actions.ts            "use server" adapters: requireUser → service → revalidate
    components/           feature UI (organisms), built from shared atoms/molecules
  components/atoms|molecules|organisms|templates/   shared, domain-free UI
  lib/                    db, auth, session, errors, logger
  db/schema.ts            app tables (+ generated auth-schema.ts)
  env.ts                  Zod-validated server env
  proxy.ts                optimistic redirects only
```

The dependency rule: `app → features/actions → service → repository → db`. Imports point
down, never up or sideways between features (share through `lib/` or a new feature).
Full rules, Server Actions vs Route Handlers, errors and logging:
[architecture.md](references/architecture.md).

## Mode 1: Build

Start from [templates/starter/](templates/starter/), a complete project verified with
lint, typecheck, unit tests, `next build`, migrations and two Playwright tests. Copy it,
rename, and replace the `projects` feature with the real domain. Each step ends on a
check you run, not on a feeling.

1. **Scaffold.** Copy `templates/starter/` (or run `npx create-next-app@latest` and add
   the starter's files). Run `npm install`.
   Done: `npm run lint` and `npm run typecheck` exit 0.
2. **Env.** Copy `.env.example` to `.env`; every variable the server reads is in
   `src/env.ts`. Done: removing a required variable makes `npm run dev` fail with a Zod
   message naming it.
3. **Database.** Model tables in `src/db/schema.ts`, `npm run db:generate -- --name <x>`,
   read the SQL, `npm run db:migrate`. Details: [auth-and-data.md](references/auth-and-data.md).
   Done: the migration file is committed and applies on an empty database.
4. **Auth.** Keep `src/lib/auth.ts`, `src/lib/session.ts`, `src/proxy.ts`, the
   `/api/auth/[...all]` route and `features/auth`. After adding a Better Auth plugin, run
   `npm run auth:schema` then `db:generate`. Done: sign-up, sign-in and sign-out work, and
   a signed-out request to a protected page redirects to `/sign-in`.
5. **First feature.** For each domain noun, create `features/<x>/` with the five files.
   Every page, action and route that touches user data calls `requireUser()` and passes
   `user.id` down; every repository query filters by it. Done: the service test proves a
   second user cannot read, update or delete the first user's rows.
6. **Rendering and caching.** Apply [caching-and-rendering.md](references/caching-and-rendering.md):
   per-user reads stream behind `<Suspense>`; shared reads get `"use cache"` + `cacheLife`
   + `cacheTag`; mutations call `updateTag`/`revalidateTag`/`revalidatePath`. Done:
   `npm run build` passes with no blocking-route error, and the route table shows the
   expected ○ / ◐ / ƒ symbols.
7. **Errors and logging.** Expected failures are `AppError` or `ZodError` and come back as
   `ActionResult`; everything else throws to `error.tsx` and is logged by pino. Done: a
   forced exception shows the error page with a digest and one JSON log line.
8. **Security baseline.** Headers in `next.config.ts`, `server-only` on server modules,
   auth checked inside every action. Checklist: [security-and-seo.md](references/security-and-seo.md#security-checklist).
   Done: every checklist line is ticked or has a written reason.
9. **SEO.** Root `metadata` with `metadataBase` and title template, per-page `metadata`
   or `generateMetadata`, `robots.ts`, `sitemap.ts`, private pages `noindex`. i18n only
   when asked ([security-and-seo.md](references/security-and-seo.md#i18n)). Done: view
   source of a public page shows title, description, canonical and Open Graph tags.
10. **Tests.** One service test per rule (Vitest + PGlite), one e2e per critical journey.
    [testing-ci-deploy.md](references/testing-ci-deploy.md). Done: `npm test` passes, and
    `npm run e2e` passes after `npm run db:migrate` and `npm run build` against a real
    Postgres.
11. **CI.** Keep `.github/workflows/ci.yml` (lint, typecheck, test, migrate, build, e2e on
    a Postgres service). Done: the workflow passes on a pull request.
12. **Deploy.** Vercel, or the `Dockerfile` (standalone output, non-root, separate
    `migrator` target). Migrations run before the new version takes traffic. Done:
    `/api/health` returns 200 on the deployed URL.
13. **Hand-off.** Update `README.md` (run, scripts, layout) and its runbook (deploy, health,
    logs, rollback, secret rotation, first incident). Done: someone new can run the app
    from the README alone.

Report at the end: the commands you ran and their exit codes. A step without its check
run is reported as not done.

## Mode 2: Design system

Read [design-system.md](references/design-system.md) and follow its steps: tokens first
(color roles with a 60-30-10 budget, type scale, 4px spacing grid, radii, shadows, light
and dark) in `globals.css`, then atoms → molecules → organisms → templates → pages, each
with its accessibility contract. The starter's `globals.css`, `atoms/` and `molecules/`
are the reference implementation.

Done when: no component contains a raw color, font size or arbitrary spacing value;
every interactive atom has a visible focus style and a 44px target; the checklist at the
end of design-system.md is ticked; screenshots of the key pages exist in light and dark.

## Mode 3: Decide

For a question like "should we split the API out?" or "how do we do multi-tenancy?":

1. Read the matching section of [decisions.md](references/decisions.md).
2. Write down the forces with numbers (users, tenants, data size, team, deadline).
3. Compare at least two options plus "do nothing" on cost to build, run and undo.
4. Recommend one, and say what signal would make you revisit it.
5. Record it with [templates/adr-template.md](templates/adr-template.md) as
   `docs/adr/NNNN-<slug>.md`.

Done when the ADR names the decision, the rejected options with reasons, the
consequences, and a revisit trigger. Decisions that change cost or data handling are
proposed to the person, not applied silently.

## Mode 4: Migrate

Read [migration.md](references/migration.md). The shape of every migration:

1. Baseline: versions, a green build, and characterization tests that pin today's
   behavior of the routes you will touch (copy [templates/migration-tracker.md](templates/migration-tracker.md)).
2. Move one route or one endpoint per change. Old and new routers run side by side.
3. After each move: the characterization tests pass, the app deploys, the tracker row
   is ticked. Then delete the old file.
4. Pull logic out of pages and API handlers into `features/<x>/service.ts` only behind
   a passing test.

Done when the tracker has no open rows, `pages/` is gone (or kept on purpose and
written down), and the characterization tests still pass.

## Gotchas found while testing this blueprint

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| `Cannot find name 'LayoutProps'` in `tsc` | route types are generated | run `next typegen` before `tsc` (the starter's `typecheck` does) |
| `npm install` ERESOLVE on `@types/node` with Vitest 5 | create-next-app pins `@types/node@^20`; Vitest 5 wants ≥22 | `npm i -D @types/node@^24` |
| blocking-route error at build | `cookies()`, `headers()` or an uncached DB read outside `<Suspense>` with Cache Components | stream it behind `<Suspense>` or cache it ([caching](references/caching-and-rendering.md)) |
| `/api/health` always returns the build-time answer | GET Route Handlers prerender under Cache Components | `await connection()` first |
| `.env.example` not committed | the scaffold's `.gitignore` has `.env*` | add `!.env.example` |
| `aria-invalid:` class has no effect | not a built-in Tailwind variant | `aria-[invalid=true]:` |
| `import "server-only"` breaks Vitest | the package throws outside a server bundle | alias it to an empty module in `vitest.config.mts` |
| sign-out in a Server Action leaves the cookie | Server Actions need Next's cookie API | `nextCookies()` as the last Better Auth plugin |

> In this repository the `templates/starter/src/app/api/auth/catch-all/` folder stands for `[...all]`: Claude rejects square brackets in skill paths. When you copy the template into a project, rename `catch-all` to `[...all]`.
