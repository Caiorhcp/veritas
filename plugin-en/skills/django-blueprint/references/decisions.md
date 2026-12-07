# Decisions

Each section: the default, when to pick something else, and what it costs to undo.
Record the outcome with `templates/adr-template.md`.

## Templates + HTMX or DRF + SPA

**Default: templates + HTMX.** One deploy, one auth system, forms and validation rendered by
Django, no client cache to invalidate, SEO for free.
**Pick DRF + SPA (React/Vite) when** the UI holds a lot of client state (editors, drag and
drop, offline), several clients (mobile, partners) need the same API anyway, or a separate
front-end team ships on its own cadence.
**Middle path**: templates for most screens, a React island mounted on one complex page,
fed by DRF endpoints on the same session.
**Undo cost**: services make it cheap either way; only views and templates are rewritten.

## Monolith or services

**Default: one Django project, apps as boundaries.** Split a service out only when one part
needs a different scaling profile, runtime or release cadence, and its interface with the
rest is already narrow (a few service functions, no shared tables). First step is always
making the boundary explicit inside the monolith (calls only through services). Undo cost
of a premature split is high: distributed transactions, two deploys, network failures.

## Multi-tenancy: row or schema

| | Row (`tenant_id` FK on every table) | Schema per tenant (`django-tenants`) | Database per tenant |
| - | --- | --- | --- |
| Isolation | in code (selectors) + optional Postgres RLS | Postgres search path | full |
| Tenants | thousands+ | tens to low thousands | few, large, regulated |
| Migrations | once | once per schema (slow with many tenants) | once per DB |
| Cross-tenant reports | easy | hard | hard |

**Default: row-level**, with the tenant resolved in middleware, passed explicitly to
selectors and services, a composite index starting with `tenant_id`, and a test per
selector proving another tenant's rows never appear. Pick schema when contracts demand
stronger isolation and tenant count stays modest; database-per-tenant for regulated
customers who require it.

## Async views

**Default: sync views under gunicorn.** Async views help when a request mostly waits on
external I/O (several HTTP calls in parallel, streaming, long-polling, SSE). Costs: ASGI
server, `sync_to_async` around ORM-heavy code (or the async ORM methods), middleware that
supports async, harder debugging. Pick it per endpoint; slow work belongs in a task anyway.
Websockets: Django Channels, as a separate decision.

## Background jobs

**Default: Django Tasks + `django-tasks-db`** (see data-and-tasks.md). Celery when you need
schedules, chains, priorities and throughput beyond a database queue, and can run Redis or
RabbitMQ; Django-Q2 when you want cron-like schedules and an admin UI without a broker.
Revisit when queue lag or the jobs table's write load shows up in Postgres metrics.

## Uploads

**Default: S3-compatible storage via `django-storages`, private bucket, signed URLs.**
Direct-to-bucket presigned uploads when files exceed a few MB or arrive in volume. Local
disk only in development.

## Search

**Default: Postgres** (`icontains` → full text with `SearchVector` + GIN → `pg_trgm`).
A dedicated engine when relevance tuning, facets or cross-entity search is a product
feature, and someone owns the indexing pipeline.

## Auth provider

**Default: Django's own auth** (+ allauth for social/MFA). A hosted identity provider when
enterprise SSO across several products or compliance requires it; cost: vendor, user
sync, harder local development.

## Django version

**Default: the latest stable release** for new projects (6.1 at the time of writing), the
LTS (5.2) when the project will sit untouched for long stretches or a dependency lags.
Upgrade path: one feature release at a time, warnings on, as in migration.md.
