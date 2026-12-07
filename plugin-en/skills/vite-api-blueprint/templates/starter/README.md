# Acme

React SPA (Vite) + API (Bun, Hono, Drizzle, Postgres) in one Bun workspace.

```
apps/web         SPA: routes, pages, features, atomic components
apps/api         API: modules/<x>/{routes,service,repository}.ts, lib/, db/
packages/shared  Zod schemas and types both apps import (the API contract)
```

## Run locally

Needs Bun 1.4+ and Postgres 16+.

```sh
bun install
cp apps/api/.env.example apps/api/.env     # edit DATABASE_URL
cp apps/web/.env.example apps/web/.env
createdb acme && createdb acme_test
bun run --cwd apps/api db:migrate
bun run dev                                # web on :5173, API on :3000 (proxied as /api)
```

| Script | What it does |
| ------ | ------------ |
| `bun run lint` / `format` | Biome check / fix |
| `bun run typecheck` | `tsc --noEmit` in every package |
| `bun run test` | shared + API (`bun test`, needs `acme_test`) + web (Vitest) |
| `bun run build` | API bundle in `apps/api/dist`, SPA in `apps/web/dist` |
| `bun run --cwd apps/web e2e` | Playwright against the built SPA and a real API |
| `bun run --cwd apps/api db:generate -- --name <change>` | new SQL migration from `db/schema.ts` |

API docs: `GET /openapi.json` (OpenAPI 3.1, built from the shared schemas).

## Runbook

**Deploy.** CI green on `main`, then:
1. Build the API image: `docker build -f apps/api/Dockerfile -t acme-api:<sha> .`
2. Run migrations once: `docker run --rm -e DATABASE_URL=... acme-api:<sha> bun dist/db/migrate.js`.
   Migrations must be backward compatible with the running version (expand, then contract).
3. Roll out the API (env: `DATABASE_URL`, `WEB_ORIGIN`, `NODE_ENV=production`, `PORT`).
4. Upload `apps/web/dist` to the CDN. Hashed `assets/*` get `Cache-Control: public, max-age=31536000, immutable`;
   `index.html` gets `no-cache`. Every unknown path serves `index.html` (SPA fallback).
   Route `/api/*` to the API (same origin), or build with `VITE_API_URL=https://api.<your-domain>`.

**Health.** `GET /health` returns 200 when the API can reach Postgres. Point the load balancer at it.

**Logs.** One JSON line per request on stdout with `requestId`; error responses carry the same
`requestId`, so a user report leads to the exact log line.

**Rollback.** Redeploy the previous image and the previous `dist/`. Never roll back a migration that
dropped data; ship a forward fix instead.

**Rotate secrets.** Change `DATABASE_URL` credentials in the platform and restart. To sign everyone
out, `truncate sessions;`.

**First incident.** Check `/health`, then the error lines (`"level":"error"`) for the `requestId`,
then Postgres connections and slow queries.
