# Testing, CI and deploy

## The test pyramid for this stack

| Layer | Runner | Where | What it proves |
| ----- | ------ | ----- | -------------- |
| shared schemas | `bun test` | `packages/shared/src/*.test.ts` | each refinement (trim, min, enum, defaults) |
| SPA units | Vitest | `apps/web/src/**/*.test.ts` | the API client, hooks with logic, pure helpers |
| API integration | `bun test` + real Postgres | `apps/api/test/*.test.ts` | routes, auth, ownership, error shape, limits, OpenAPI coverage |
| end to end | Playwright | `apps/web/e2e/*.spec.ts` | the critical journeys on the built SPA + real API |

API tests go through `app.request(path, init)`: no port, no server, the full middleware
chain. `test/setup.ts` (preloaded by `bunfig.toml`) migrates once and truncates before each
test. Bun loads `.env.test` when running tests; the committed file points at a local
`acme_test` database and holds no secret. CI overrides `DATABASE_URL` from its service.

Rules:

- Parse responses with the shared schemas in tests. It removes `unknown` casts and turns
  contract drift into a red test.
- Every module gets an ownership test: a second user receives 404 on read, update, delete
  and an empty list.
- One test per business rule, named as the rule ("duplicate email is a 409").
- The API client test stubs `fetch` (`vi.stubGlobal`); component tests are worth adding when
  a component has branching logic (add `@testing-library/react` and `jsdom` then).
- E2E covers journeys, not every field: sign up → core action → sign out, and the redirect
  for signed-out visitors. Use roles and labels as locators.

## CI (`.github/workflows/ci.yml`)

Postgres 18 service → `bun install --frozen-lockfile` → lint → typecheck → test → build →
migration drift check (`drizzle-kit generate` must produce no new file) → Playwright
(`playwright install --with-deps chromium`, migrate, `bun run e2e`) → report artifact on
failure. Keep it under ten minutes; split e2e into its own job when it grows.

## Deploy: SPA

`apps/web/dist` is static. Any CDN or object storage with SPA fallback works.

- `index.html`: `Cache-Control: no-cache`. `assets/*` (hashed): `public, max-age=31536000, immutable`.
- Unknown paths serve `index.html` with status 200 (client-side routes).
- Security headers at the CDN: `Content-Security-Policy` (start with
  `default-src 'self'; connect-src 'self' https://api.<domain>; img-src 'self' data:;
  style-src 'self'; frame-ancestors 'none'`), `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- API location: route `/api/*` to the API at the CDN (same origin, no CORS), or build with
  `VITE_API_URL=https://api.<domain>` and set the API's `WEB_ORIGIN` to the SPA origin.
- Preview deployments need their origin in `WEB_ORIGIN`; prefer the same-origin `/api` route
  so previews work without CORS changes.

## Deploy: API

`apps/api/Dockerfile`, built from the repo root: stage one installs the workspace and runs
`bun build` (one minified file plus source map); stage two copies `dist/` and `drizzle/` onto
`oven/bun:1.4-slim` and runs as the `bun` user. No `node_modules`, no sources in the image.

Order on every release:
1. `bun dist/db/migrate.js` once (release command, job or init container). Migrations stay
   backward compatible with the running version.
2. Roll out the new image; the platform health check hits `GET /health` (checks Postgres).
3. On `SIGTERM` the server stops accepting connections, finishes in-flight requests and closes
   the pool.

Run more than one instance only after moving rate-limit counters out of memory.

## Observability checklist

- [ ] JSON logs shipped and searchable by `requestId`
- [ ] Alert on 5xx rate and on `/health` failing
- [ ] p95 latency per route (from the access log or the platform)
- [ ] Error tracking in the SPA (window `error` and `unhandledrejection`, or a vendor SDK)
- [ ] Database backups with a tested restore
