# Decisions

Each section: the default, the forces that change it, and what to write in the ADR. Record
every non-default choice with `templates/adr-template.md`.

## SPA + API or full-stack

**Default: SPA + API** when the product lives behind a login, the API has or will have
another client (mobile app, partners, integrations, workers), and the team wants the API
deployable on its own.

**Full-stack (Next.js, React Router framework mode, TanStack Start)** when public pages need
SEO and fast first paint, most screens are reads of the user's own data, and there is one
client. Middle path: keep the SPA, put marketing pages on a static site generator.

Signals to revisit: a second client appears (→ split), or more than a third of routes are
public and indexed (→ full-stack or a separate marketing site).

## Hono or NestJS

| Force | Hono (default) | NestJS |
| ----- | -------------- | ------ |
| team size | 1–6 people | many teams, module ownership |
| style | functions, explicit wiring | classes, DI, decorators |
| cold start, footprint | small | larger |
| tests | `app.request()`, no server | `Test.createTestingModule`, supertest |
| runtime | Bun, Node, edge workers | Node |

Pick Nest when the team already ships Nest, or when cross-cutting concerns (guards,
interceptors, CQRS) are the daily work. Otherwise Hono: less code per endpoint and less to
learn. Either way the shared contract and the layers stay. See [nestjs-alternative.md](nestjs-alternative.md).

## REST or RPC

**Default: REST + OpenAPI** documented from the shared Zod schemas. Any client can consume it,
caching and status codes are standard, the contract is explicit.

**Hono RPC (`hc<AppType>`)** gives end-to-end types without a schema package, but couples the
SPA to the API's TypeScript types and to Hono, and only TypeScript clients benefit. Good for
an internal admin SPA that will never have another consumer. **tRPC** is the same trade with a
non-HTTP-shaped API. **GraphQL** when many clients need different shapes of a large graph and
the team will run the tooling (persisted queries, depth limits, dataloaders).

## Auth

| Option | Choose when |
| ------ | ----------- |
| cookie session, own tables (default) | browser-only clients, you own the user table |
| short JWT + rotating refresh | mobile/CLI/partner clients, or stateless verification across services |
| hosted provider (Clerk, Auth0, Cognito, WorkOS) | SSO/SAML, MFA, compliance or user admin are requirements now |
| auth library (Better Auth, Lucia-style patterns) | many providers and flows, still in your database |

Whatever the choice: passwords hashed with Argon2id, rate-limited sign-in, revocable
sessions, no tokens in `localStorage`. The ADR states which clients exist and who can revoke
access.

## Multi-tenancy

1. **Shared tables + `org_id` column (default).** Every tenant-owned table has `org_id`,
   every repository function takes it, every query filters by it, and a cross-tenant test
   exists per module. Add Postgres row-level security as a second lock once the schema
   settles.
2. **Schema per tenant** when tenants need custom fields or isolated restores; migrations
   run N times.
3. **Database per tenant** for contractual isolation or very uneven tenant sizes; operations
   cost scales with tenants.

Session holds the active `orgId`; switching org is a request that checks membership. Roles
live on the membership row, not the user.

## Background jobs and scheduling

- A few jobs per minute, retries tolerable: a Postgres-backed queue (pg-boss, Graphile Worker)
  in a second process from the same image. No new infrastructure.
- High volume or fan-out: Redis + BullMQ, or the cloud's queue.
- Scheduled work: the platform's cron calling an authenticated internal endpoint, or the
  queue's scheduler. Never `setInterval` in the API process (several instances = several runs).
- Jobs are idempotent (a key per job), and the worker uses the same service layer as routes.

## File uploads

Default: presigned URLs. The SPA asks the API for an upload URL (`POST /uploads` with name,
type, size, validated by Zod), uploads straight to object storage, then confirms; the API
stores the key, not the file. Limit type and size when signing, serve private files through
short-lived signed GET URLs, scan if users share files with each other. Proxying uploads
through the API is acceptable only for small files (< 5 MB) and low volume.

## Client state library

TanStack Query for server state is not optional in this blueprint. For client state,
start with `useState` and the URL; add Zustand when two distant components need the same
client-only value. Redux Toolkit only in codebases that already use it.
