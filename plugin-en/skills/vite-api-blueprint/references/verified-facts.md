# Verified facts

What this blueprint was checked against, how, and what was not checked. When the installed
package's own docs or types disagree with this file, the package wins.

## Versions the starter was tested with (2026-12-02, Windows 11, Postgres 18)

| Package | Version | How it was checked |
| ------- | ------- | ------------------ |
| bun | 1.4.5 | install, workspace scripts, `bun test`, `bun build`, running the bundle |
| hono | 4.13.23 | 12 integration tests through `app.request()`; bundled server smoke run |
| @hono/zod-validator | 0.9.1 | 422 validation tests |
| drizzle-orm / drizzle-kit | 0.45.4 / 0.31.11 | `drizzle-kit generate` (and "No schema changes" on rerun), migrator on empty Postgres 18 |
| postgres (postgres.js) | 4.2.0 | all API tests on a real Postgres 18 cluster |
| zod | 4.6.7 | shared tests, `z.toJSONSchema`, `z.strictObject` |
| uuidv7 | 1.2.1 | ids in tests |
| typescript | 7.0.2 | `tsc --noEmit` in all three packages |
| @biomejs/biome | 2.6.9 | `biome check` on the whole repo |
| react / react-dom | 19.3.1 | typecheck and `vite build` |
| react-router | 8.5.3 | typecheck and build (`BrowserRouter`, `Routes`, `lazy`) |
| @tanstack/react-query | 5.108.4 | typecheck and build |
| zustand | 5.1.0 | typecheck and build (`persist`) |
| react-hook-form / @hookform/resolvers | 7.92.0 / 7.0.10 | typecheck with `zodResolver(zod4Schema)` |
| vite / @vitejs/plugin-react | 8.4.1 / 6.3.1 | `vite build` (code-split `ProjectsPage` chunk) |
| tailwindcss / @tailwindcss/vite | 4.3.5 | built CSS inspected (tokens, `light-dark()` lowering) |
| vitest | 5.1.2 | 4 client tests |
| @playwright/test | 1.65.2 | typecheck only, **e2e not run** |

Commands run on the starter, all exit 0: `bun install`, `bun run lint`, `bun run typecheck`,
`bun run test` (shared 2, API 12, web 4), `bun run build`, `bun dist/db/migrate.js`, then
`bun dist/index.js` with `GET /health` → 200 and `GET /projects` → 401 in the shared error
shape, with one JSON log line per request.

## Checked in installed source or types

- Hono `csrf()` only inspects form-type content types (urlencoded, multipart, text/plain) and
  passes when either the `Origin` or the `Sec-Fetch-Site` check passes (`hono/dist/middleware/csrf`).
- Hono cookie helper throws when a `__Host-` cookie is set without `Secure` (`hono/dist/utils/cookie.js`).
- Bun's `Response.json()` is typed `Promise<unknown>` in @types/bun 1.4.5.
- Bun loads `.env.test` during `bun test`: the API tests got `WEB_ORIGIN` from it.
- Biome 2.6 `biome migrate` rewrote `"recommended": true` to `"preset": "none"` in this config;
  `"preset": "recommended"` was confirmed to report `noExplicitAny` and `noDoubleEquals`.
- Tailwind 4.3 build lowers `light-dark()` to `--lightningcss-light/dark` variables and emits
  them for `:root`, the `prefers-color-scheme: dark` media query and `[data-theme]` selectors.
- Docker Hub tag `oven/bun:1.4-slim` exists (HTTP 200 from the registry API).

## Not verified

- **Playwright e2e** (`apps/web/e2e`): written and typechecked, not executed (no browser
  install on the test machine). `vite preview` reusing `server.proxy` for `/api` is from the
  Vite docs, not observed.
- **Dockerfile**: not built (no Docker daemon used). The bundle and migrator it copies were
  built and run outside Docker.
- **GitHub Actions workflow**: not run on GitHub. `oven-sh/setup-bun@v2`, `actions/checkout@v5`
  and `upload-artifact@v4` versions are from memory.
- **NestJS snippets** in nestjs-alternative.md: not compiled; `@nestjs/throttler`,
  `@nestjs/swagger`, `argon2` were not installed.
- `@hono/zod-openapi` as an alternative OpenAPI style: not installed or tested.
- The `X-Request-Id` response header name is the documented default of Hono's `requestId()`;
  the starter's tests assert the `requestId` in the error body, not the header.
- CDN headers, CSP starting point and cache rules in testing-ci-deploy.md are standard
  practice, not tested against a specific provider.
- Library names in decisions.md (pg-boss, Graphile Worker, BullMQ, hosted auth providers) are
  pointers, not evaluated versions.

## Other versions

- **React Router 6/7**: import from `react-router-dom` (v6) or either package (v7); the
  `<Routes>` code is the same.
- **Zod 3**: `z.email()`, `z.uuid()`, `z.iso.datetime()` become `z.string().email()`,
  `.uuid()`, `.datetime()`; `z.toJSONSchema` does not exist (use `zod-to-json-schema`).
- **Tailwind 3**: tokens move to `tailwind.config` `theme.extend.colors` with CSS variables;
  no `@theme`.
- **TypeScript 5.x**: the same `tsconfig.base.json` works.
- **Node instead of Bun for the API**: replace `Bun.serve` with `@hono/node-server`,
  `Bun.password` with `argon2`, `bun test` with Vitest; pnpm workspaces.
