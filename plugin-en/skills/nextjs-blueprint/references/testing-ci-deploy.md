# Testing, CI and deploy

## What to test, where

| Layer | Tool | What a test proves |
| ----- | ---- | ------------------ |
| `schema.ts` | Vitest | edge inputs are accepted or rejected with the right message |
| `service.ts` | Vitest + PGlite | each business rule, and that user B cannot touch user A's rows |
| components with logic | Vitest + Testing Library (add when needed) | states that a person can see |
| critical journeys | Playwright against `next start` | sign-up → core action → result, and the signed-out redirect |

Skip tests for pages and actions that only wire things together; the e2e covers them.

## Service tests on PGlite

`src/test/db.ts` creates an in-memory Postgres per test file and applies the real
migrations from `drizzle/`, so tests exercise the same SQL as production. The test file
swaps the app's `db` for it with `vi.mock("@/lib/db", async () => ({ db: await createTestDb() }))`
and then imports the service; nothing else is mocked. `server-only` is aliased to an
empty module in `vitest.config.mts`.

Pattern for every owned resource:

```ts
it("does not let another user delete a project", async () => {
  const p = await createProject(alice, { name: "A" });
  await deleteProject(bob, p.id).catch(() => {}); // a not-found error is fine too
  expect(await listProjects(alice)).toHaveLength(1);
});
```

## Playwright

- Runs against a production build (`webServer: npm run start`), so build first.
- Each test signs up a unique user (`user-${Date.now()}@example.test`); no shared state,
  no cleanup order.
- Select by role and label (`getByRole`, `getByLabel`), which also checks accessibility.
- Keep the suite to the journeys that would cost money or trust if broken.

## CI (`.github/workflows/ci.yml`)

One job, in this order: `npm ci` → lint → typecheck → unit tests → migrate on a Postgres
service → build → install Chromium → e2e → upload the report on failure. Order matters:
cheap checks fail first. Add branch protection requiring this job.

## Deploy

**Migrations first.** A release applies pending migrations, then switches traffic. Write
migrations that the previous version can survive (add a column nullable, backfill, then
make it required in a later release; never rename in place).

**Vercel**

1. Import the repo; set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` for
   Production and Preview (preview gets its own database or branch).
2. Run `npm run db:migrate` as a step before the deploy (CI job on `main`, or the build
   command `npm run db:migrate && npm run build` if you accept migrating from the build).
3. Use a pooled connection string for serverless (the provider's pooler URL).

**Docker / any host**

1. `docker build -t app .` (standalone output, non-root user).
2. `docker build --target migrator -t app-migrate .` and run it with `DATABASE_URL`
   before starting the new container.
3. Run with `--env-file`; put a reverse proxy with TLS in front; health check on
   `/api/health`.

Done when: `/api/health` returns 200 from the deployed URL, and the README records which
path was used.

## Runbook (copy into the README)

- **Deploy**: merge to `main` → CI green → migrate → release.
- **Health**: `GET /api/health` (checks the database).
- **Logs**: pino JSON on stdout; search by `digest` from the error page.
- **Rollback**: redeploy the previous build. Migrations are forward-only; a bad one is
  fixed by a new migration.
- **Rotate a secret**: set the new value in the host, redeploy. Rotating
  `BETTER_AUTH_SECRET` signs everyone out.
- **First incident**: check health, recent deploys, then logs around the first error.
