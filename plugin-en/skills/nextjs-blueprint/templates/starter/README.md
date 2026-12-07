# Starter

Next.js 16 (App Router, Cache Components) · Better Auth · Postgres + Drizzle · Tailwind v4 · Vitest · Playwright.

## Run locally

```bash
cp .env.example .env          # fill BETTER_AUTH_SECRET (openssl rand -base64 32) and DATABASE_URL
npm install
npm run db:migrate            # applies drizzle/*.sql
npm run dev                   # http://localhost:3000
```

## Scripts

| Script | What it does |
| ------ | ------------ |
| `dev` / `build` / `start` | Next.js |
| `lint` | ESLint (`next build` no longer lints) |
| `typecheck` | `next typegen` (route types such as `LayoutProps`) then `tsc --noEmit` |
| `test` | Vitest; service tests run on in-process Postgres (PGlite) with the real migrations |
| `e2e` | Playwright against `next start`; needs a built app and a migrated database |
| `db:generate` | New migration from `src/db/schema.ts` (`-- --name <what>`) |
| `db:migrate` | Apply pending migrations |
| `auth:schema` | Regenerate `src/db/auth-schema.ts` after changing Better Auth plugins |

## Layout

```
src/app/            routes only: pages, layouts, route handlers, metadata
src/features/<x>/   schema.ts (Zod) → service.ts (rules) → repository.ts (SQL)
                    actions.ts (Server Actions), components/ (feature UI)
src/components/     shared UI by atomic level: atoms/, molecules/, organisms/, templates/
src/lib/            db, auth, session, errors, logger
src/db/             Drizzle schema (auth-schema.ts is generated)
drizzle/            SQL migrations, committed
```

## Runbook

**Deploy.** CI green on `main` → run migrations (`npm run db:migrate`, or the Docker
`migrator` target) → deploy the app. Migrations must be backward compatible with the
version still running (add column → deploy → backfill → drop old column later).

**Health.** `GET /api/health` returns 200 `{"status":"ok"}` when the app can reach the
database, 503 otherwise.

**Logs.** JSON lines on stdout (pino). Search by `level>=50` for errors. The error page
shows a `digest`; the same digest appears in the server log.

**Rotate the auth secret.** Changing `BETTER_AUTH_SECRET` signs everyone out. Schedule it,
update the variable on the host, redeploy.

**Roll back.** Redeploy the previous build. Never roll back a migration that dropped data;
write a forward fix instead.

**Incident: users cannot sign in.** Check `/api/health` → check `BETTER_AUTH_URL` matches
the public origin (cookies are scoped to it) → check the clock on the host → read logs
for `APIError`.
