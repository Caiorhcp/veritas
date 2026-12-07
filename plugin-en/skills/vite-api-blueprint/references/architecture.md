# Architecture

## Monorepo and workspace tool

```
package.json        workspaces: ["apps/*", "packages/*"]; lint, typecheck, test, build fan out
bun.lock            the only lockfile
biome.json          lint + format for every package
tsconfig.base.json  strict, moduleResolution "bundler", noEmit; each package extends it
apps/api  apps/web  packages/shared
```

**Why Bun workspaces.** The API runs on Bun, so Bun is already required. Using it for the
workspace too means one install, one lockfile, `workspace:*` links and
`bun run --filter '*' <script>` without a second tool. Turborepo or Nx earn their place at
roughly five or more packages or when CI time matters enough for remote caching; add them
on top later, the layout does not change.

**When pnpm instead.** The API is NestJS on Node (or the team cannot run Bun in production):
`pnpm-workspace.yaml` with the same globs, `workspace:*` deps, `pnpm -r run <script>`.
Everything else in this blueprint stays the same.

**Shared package without a build step.** `packages/shared/package.json` exports
`./src/index.ts`. Vite, Bun and `tsc` (moduleResolution `bundler`) all read TypeScript
source, so there is no `dist/` to forget to rebuild. If a Node-only consumer appears
(NestJS compiled with `tsc`), add a `build` script that emits JS + `.d.ts` and point
`exports` at it.

What belongs in `shared`: Zod schemas for request and response bodies, inferred types, the
list of error codes, constants both sides need (page sizes, enum values). What does not:
database rows, Drizzle types, React code, anything with a runtime dependency other than Zod.

## Dependency rules

- `apps/web` and `apps/api` import `@acme/shared`; `shared` imports nothing from the apps.
- The SPA never imports from `apps/api` (not even types). If the SPA needs a type, it moves
  to `shared`.
- API: `routes → service → repository → db`. Routes do not touch Drizzle; repositories do not
  know HTTP; services do not read headers or cookies, they receive `userId`.
- SPA: `routes → pages → features → components`. `components/` never imports `features/` or
  calls the API. Cross-feature reuse goes to `components/` or a new feature.
- Internal imports use `@/` (both apps map it to `src/`), never `../../..`.

## Request flow (API)

```
requestId → access log → secureHeaders → cors → csrf → bodyLimit
  → router (requireUser, rateLimit, validate) → service → repository → Postgres
  ← service maps rows to the shared output type ← c.json(...)
errors anywhere → app.onError → { error: { code, message, requestId, details? } }
```

The service maps rows to the shared type (`toProject`). That mapper is the point where
internal columns (`ownerId`, `updatedAt`, `passwordHash`) stop; the integration test uses
`z.strictObject(projectSchema.shape)` so a leaked field fails.

## Error model

| Situation | Thrown as | Status | `code` |
| --------- | --------- | ------ | ------ |
| invalid body, params or query | `validate()` → `AppError` | 422 | `VALIDATION` |
| malformed JSON, bad Content-Type | Hono `HTTPException` | 400 | `VALIDATION` |
| no or expired session | `unauthorized()` | 401 | `UNAUTHORIZED` |
| CSRF check failed | Hono `HTTPException` | 403 | `FORBIDDEN` |
| not found or not yours | `notFound()` | 404 | `NOT_FOUND` |
| unique violation, state conflict | `conflict()` | 409 | `CONFLICT` |
| rate limit | `rateLimit()` | 429 + `Retry-After` | `RATE_LIMITED` |
| anything else | any `Error` | 500, logged with stack | `INTERNAL` |

Rules: "not yours" is 404, not 403, so ids cannot be probed. Messages are safe to show to
the user; details are field-level only. The SPA's `ApiError` carries `status` and the
parsed body, so components switch on `code`, never on message text.

## Logging

One JSON line per request (`requestId`, method, path, status, ms) and one per unhandled
error (with stack). The `requestId` is also in the error body and the `X-Request-Id`
response header, so a support ticket maps to one log line. Never log bodies, cookies,
passwords, tokens or personal data; add fields deliberately. Move to pino when you need
redaction paths or log shipping transports.

## Configuration

Both apps validate env at startup with Zod and crash with the variable name. The SPA's
`VITE_*` values are compiled into public JavaScript: API base URL, feature flags, public
keys only. Secrets live only in the API's environment.
