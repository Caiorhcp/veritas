# Architecture decisions

Each section gives the default, the forces that move you off it, and what to write in
the ADR. Numbers are starting points; replace them with the project's own.

## When Next.js fits

Default: one Next.js app holds UI, Server Actions and the data layer.
Move off when: the product is a logged-in SPA with no public pages and a separate API
already exists (Vite + that API is simpler); or most traffic is long-lived connections
(chat, games) better served by a dedicated server; or the team is mostly backend in
another language and the UI is thin.

## Monolith or separate API

Default: monolith. Server Actions call services directly; Route Handlers exist only
for outside callers (webhooks, mobile app, public API).
Split when: a second client (mobile, partner) needs the same rules **and** release
cadences differ, or a part needs to scale or deploy independently. First step is
cheap: the `features/<x>/service.ts` layer already is the API; expose it through
Route Handlers with the same Zod schemas before moving it to another process.

## Rendering strategy

Default: static shell + streamed per-user parts (Cache Components). Fully static for
marketing and docs; fully dynamic only for pages that are entirely per request.
Write down: which routes are `○`, `◐`, `ƒ`, and why each `ƒ` is necessary.

## Multi-tenancy

| Option | Pick when | Cost |
| ------ | --------- | ---- |
| `tenantId` column on every table, filtered in repositories | default; up to thousands of tenants | one forgotten filter leaks data: enforce in repositories and test it |
| + Postgres Row Level Security | regulated data, or many people writing queries | session variable per request; harder debugging |
| schema per tenant | few large tenants needing per-tenant restore | migrations run N times |
| database per tenant | contractual isolation or data residency | provisioning and pooling per tenant |

Resolve the tenant once (subdomain, path segment or the user's membership) in
`lib/session.ts`, return `{ user, tenantId }`, and pass `tenantId` down exactly like
`userId`. Better Auth's organization plugin covers membership and roles.

## Background jobs and cron

Server Actions must finish in one request. Anything slower than ~5 s, retried, or
scheduled is a job.

- **Scheduled**: Vercel Cron or the host's scheduler calls a Route Handler
  (`app/api/cron/<job>/route.ts`) protected by a secret header; the handler calls
  `features/<x>/jobs.ts`.
- **Queued**: a managed queue (Inngest, Trigger.dev, QStash, SQS) or a Postgres table
  polled by a worker (`pg-boss`) when you self-host and volume is modest.
- Every job is idempotent (safe to run twice) and logs start, end and failure.

## File uploads

Default: direct upload to object storage (S3, R2, Vercel Blob) with a pre-signed URL
created by a Server Action after `requireUser()` and a size/MIME check. Store only the
key in Postgres; serve private files through short-lived signed URLs. Never write
uploads to the app's disk; containers and serverless functions lose it.

## Auth provider

Default: Better Auth in the app's database. Hosted provider (Clerk, Auth0, WorkOS) when
enterprise SSO/SCIM is needed now, or the team must not hold password hashes. Record
the exit cost: user export and password-hash migration.

## State on the client

Default: none. Server Components fetch, forms post to actions, `useActionState` shows
results. Add TanStack Query only for client-side polling or infinite lists; a store
(Zustand) only for state shared by distant client components.

## Writing the ADR

Copy [../templates/adr-template.md](../templates/adr-template.md). One decision per file,
numbered, never edited after acceptance; a new ADR supersedes an old one and links it.
