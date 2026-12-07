# Verified facts

What this blueprint was checked against, how, and what was not checked. When the
installed docs (`node_modules/next/dist/docs/`) disagree with this file, the docs win.

## Versions the starter was tested with

| Package | Version | How it was checked |
| ------- | ------- | ------------------ |
| next, eslint-config-next | 16.4.6 | `next build`, `next typegen`, `next start` |
| react, react-dom | 19.3.0 | build and e2e |
| better-auth (+ drizzle adapter) | 1.7.29 | e2e sign-up, sign-in, sign-out, protected redirect |
| drizzle-orm / drizzle-kit | 0.45.4 / 0.31.11 | `db:migrate` on an empty Postgres 18 |
| zod | 4.6.7 | unit tests |
| tailwindcss | 4.3.3 | build output |
| vitest | 5.1.2 | `npm test` (service tests on PGlite 0.6.1) |
| @playwright/test | 1.65.1 | `npm run e2e`, 2 tests, Chromium |

Commands run on the starter, all exit 0: `npm run lint`, `npm run typecheck`, `npm test`,
`npm run build`, `npm run db:migrate`, `npm run e2e`.

## Checked against the Next.js 16 docs shipped in `node_modules`

- `cacheComponents: true` in `next.config.ts` turns on `"use cache"`, `cacheLife`,
  `cacheTag` and Partial Prerendering; request-time reads (`cookies()`, `headers()`,
  uncached data) must sit behind `<Suspense>` or the build fails.
- `updateTag(tag)` expires a tag immediately (read-your-own-writes) and is meant for
  Server Actions. `revalidateTag(tag, "max")` is the recommended stale-while-revalidate
  form. `revalidatePath(path)` still works for route-level refresh.
- `"use cache: private"` exists for caching data that depends on the request.
- The middleware file is `src/proxy.ts` (renamed from `middleware.ts`).
- GET Route Handlers are prerendered unless they read request data; `await connection()`
  makes one run per request.

## Not verified (say so if you rely on it)

- A real Vercel deployment and a real GitHub Actions run. The workflow file is the
  same command sequence that passed locally, but it was not executed on GitHub.
- `docker build` of the `Dockerfile` (the standalone output it copies was produced
  by `next build`; the image itself was not built during testing).
- OAuth providers, email verification and password reset flows of Better Auth.
- i18n routing guidance in [security-and-seo.md](security-and-seo.md#i18n).

## Other versions

If the project is not on Next.js 16:

- **Next 15**: the file is `middleware.ts`, not `proxy.ts`. `cacheComponents` does not
  exist; `"use cache"` sits behind an experimental flag. Use `revalidatePath` /
  single-argument `revalidateTag`, and `export const dynamic` where needed. `params`
  and `searchParams` are already Promises.
- **Next 14 or older**: `params` are plain objects and `cookies()` is synchronous.
  Upgrade first (Mode 4), with the official codemods, before applying this blueprint.
- **Other libraries**: Zod 3 uses `z.string().email()` instead of `z.email()`;
  Tailwind 3 keeps tokens in `tailwind.config` instead of `@theme`. Read the installed
  package's changelog before copying code from the starter.
