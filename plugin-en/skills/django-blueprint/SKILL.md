---
name: django-blueprint
description: Use when creating, structuring, reviewing or migrating a production Django project - a new project from scratch, env-driven settings with validation, apps with models, selectors and services behind thin views and serializers, a custom user model, auth (built-in vs allauth, DRF session vs JWT), Postgres and migrations, WhiteNoise and S3 storage, background jobs (Django Tasks, Celery, Django-Q2), caching, check --deploy, CSP, admin hardening, logging, pytest-django, factory_boy, Playwright, ruff, GitHub Actions, Docker with gunicorn or uvicorn, PaaS deploy, README and runbook; a template design system with HTMX, Alpine and Tailwind v4 tokens, dark mode and atomic partials; architecture decisions and ADRs (templates + HTMX vs DRF + SPA, monolith vs services, multi-tenancy, async views, jobs, uploads, search); or refactoring fat views and models into services, untangling settings, upgrading Django, or adding a custom user model late.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: en
  summary: Build, design, decide and migrate a Django 6 project from one tested blueprint - env-validated settings, services and selectors, email-login user, HTMX templates on Tailwind v4 tokens, a DRF API on the same services, Django Tasks, CSP, CI, Docker and ADRs.
  tags:
  - django
  - python
  - drf
  - htmx
  - alpine
  - tailwind
  - postgres
  - uv
  - pytest
  - factory-boy
  - playwright
  - ruff
  - celery
  - django-tasks
  - whitenoise
  - design-system
  - atomic-design
  - github-actions
  - docker
  - gunicorn
  - adr
  - migration
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Django Production Blueprint

One skill, four modes. Pick the mode from the request, then follow only its section:

| The person wants to… | Mode |
| -------------------- | ---- |
| start a Django project, or bring one up to production grade | [1. Build](#mode-1-build) |
| create or fix tokens, template components, dark mode, a11y | [2. Design system](#mode-2-design-system) |
| choose between options, or record a choice | [3. Decide](#mode-3-decide) |
| untangle fat views, messy settings, upgrade Django, swap the user model | [4. Migrate](#mode-4-migrate) |

The starter was run on 2026-12-02 with **Python 3.13, Django 6.1.4, DRF 3.18, django-tasks-db
0.13, django-htmx 1.29, WhiteNoise 6.12, psycopg 3.3, pytest 9 + pytest-django 4.14, ruff
0.17, Tailwind 4.3, htmx 2.0 and Postgres 18**. What was run, what was only read, and what
was not checked: [verified-facts.md](references/verified-facts.md).

## Before any mode: read the project

1. Read `pyproject.toml` (or `requirements*.txt`) and the lockfile: Django major, DRF, auth
   packages, task queue, Python version. Run `python -m django --version` if a venv exists.
2. Find the settings: one module, a `settings/` package, or `DJANGO_SETTINGS_MODULE`
   switching files. Grep for `os.environ` and `config(` to see how env is read.
3. Find `AUTH_USER_MODEL`. Its absence in a project with data changes Mode 4's plan.
4. Find the front: templates only, templates + HTMX/Alpine, DRF + a separate SPA, or both.
5. In an existing project, its conventions win for code you touch; this blueprint is the
   target you move towards, one change at a time (Mode 4).

Done when you can state: Django and Python versions, settings layout, user model, auth
mechanism, front style, task runner, database, which test runner exists.

## The stack and why

| Concern | Choice | Why | Pick the alternative when |
| ------- | ------ | --- | ------------------------- |
| Front | templates + HTMX, Tailwind v4 tokens | one deploy, no client state to sync, forms and auth for free | a rich client, offline, or other API consumers: DRF + SPA ([decisions](references/decisions.md#templates--htmx-or-drf--spa)) |
| API | DRF on the same services | the API is another transport, not another domain | - |
| Settings | one `settings.py`, every knob from env (`django-environ`), fail fast | one file to read; prod and dev differ only by env | - |
| Layers | models → selectors (reads) / services (writes) → thin views and serializers | rules testable without HTTP; views stay boring | a CRUD admin tool with no rules: generic views are fine |
| User | custom `User` with email login, from the first migration | swapping later is the most expensive Django migration | - |
| Auth | built-in auth views + a login throttle | no extra dependency for email + password | social login, MFA, email verification: [allauth](references/api-and-auth.md#built-in-auth-or-allauth) |
| API auth | DRF `SessionAuthentication` (same site, CSRF on) | the browser already has the session; nothing stored in JS | mobile or third-party clients: SimpleJWT ([api-and-auth](references/api-and-auth.md#session-or-jwt)) |
| Jobs | Django Tasks (`django.tasks`) + `django-tasks-db` worker | standard API, no broker, the queue lives in Postgres | high volume, schedules, chains, Redis already there: Celery ([data-and-tasks](references/data-and-tasks.md#background-tasks)) |
| Static / media | WhiteNoise manifest storage; S3-compatible via `django-storages` | no CDN needed to start; media never on the container disk | - |
| Quality | ruff, pytest-django, factory_boy, Playwright | one linter/formatter; fixtures as code | - |
| Serve | gunicorn (WSGI) in Docker | sync views, the boring path | async views or websockets: uvicorn workers ([decisions](references/decisions.md#async-views)) |

## Architecture (all modes)

```
config/settings.py         env → settings, validated at import; urls.py; wsgi.py; asgi.py
apps/core/                 DomainError, DRF exception handler, health view
apps/<x>/models.py         fields, constraints, small @property; no workflows
apps/<x>/selectors.py      reads: querysets always scoped by owner or tenant
apps/<x>/services.py       writes: keyword-only functions, transactions, on_commit side effects
apps/<x>/tasks.py          @task functions; take ids, not model instances
apps/<x>/forms.py          shape of HTML input
apps/<x>/views.py          HTTP only: auth, form, call service, choose template or partial
apps/<x>/api/              serializers (shape only) + views + urls for DRF
templates/components/atoms|molecules|organisms/   partials with a documented contract
templates/<x>/             pages; `{% partialdef %}` blocks double as HTMX responses
```

Dependency rule: `views/api → services/selectors → models`. Services never import from
views, forms or `api/`; a service raises `DomainError`, never an HTTP or DRF exception.
Full rules: [architecture.md](references/architecture.md).

## Mode 1: Build

Start from [templates/starter/](templates/starter/), a complete project verified with ruff,
`makemigrations --check`, `check --deploy`, 24 tests on a real Postgres 18, the Tailwind
build and `collectstatic`. Copy it, rename `acme`, replace `projects` with the real domain.
Each step ends on a check you run.

1. **Scaffold.** Copy `templates/starter/`, `cp .env.example .env`, `uv sync`,
   `npm install && npm run build`. Done: `uv run ruff check .` and
   `uv run python manage.py check` exit 0.
2. **Settings.** Every value that differs between environments comes from env in
   `config/settings.py`; required ones have no default. [settings-and-security.md](references/settings-and-security.md).
   Done: unsetting `DJANGO_SECRET_KEY` fails with a message naming it, and a short key with
   `DJANGO_DEBUG=false` raises `ImproperlyConfigured`.
3. **User model.** Keep `apps/accounts` (email as `USERNAME_FIELD`, custom manager and admin)
   before the first `migrate`. Done: `0001_initial` of `accounts` creates `User`, and
   `AUTH_USER_MODEL = "accounts.User"`.
4. **Database.** Postgres via `DATABASE_URL`; constraints in `Meta.constraints`, not only in
   forms; `makemigrations`, read the SQL with `sqlmigrate`, `migrate`. Rules for safe
   migrations: [data-and-tasks.md](references/data-and-tasks.md#migrations). Done:
   `makemigrations --check --dry-run` says "No changes detected" and migrations apply on an
   empty database.
5. **Auth.** Built-in `LoginView` with the throttle, `LogoutView` by POST, a signup service.
   Pick allauth or JWT only for the reasons in [api-and-auth.md](references/api-and-auth.md).
   Done: the auth tests pass, including the throttle (429) and duplicate email.
6. **First app.** `models.py` → `selectors.py` → `services.py` → `forms.py` → `views.py` →
   templates. Every read goes through a selector scoped by owner. Done: a test proves a
   second user gets 404 on every object URL of the first user's rows.
7. **HTMX screens.** Full page for normal requests, the page's `#partial` for
   `request.htmx`; progressive enhancement (forms work without JS). [frontend-htmx.md](references/frontend-htmx.md).
   Done: tests assert the HTMX response has no `<html` and the plain POST redirects (PRG).
8. **API.** DRF views call the same selectors and services; `DomainError` → JSON
   `{"error": {"code", "message"}}`; pagination and throttling on by default. Done: API
   tests cover 403 anonymous, 404 foreign object, 409 domain conflict, 403 without CSRF.
9. **Background work.** `@task` functions enqueued with `transaction.on_commit`; immediate
   backend in dev and tests, `db_worker` in production. [data-and-tasks.md](references/data-and-tasks.md#background-tasks).
   Done: a test with `django_capture_on_commit_callbacks(execute=True)` sees the side effect.
10. **Static, media, cache.** WhiteNoise + `collectstatic`; media on S3 when
    `AWS_STORAGE_BUCKET_NAME` is set; `CACHE_URL=redis://…` in production. Done:
    `collectstatic --noinput` succeeds with production env after `npm run build`.
11. **Security.** CSP with nonces, HSTS, secure cookies, admin at `DJANGO_ADMIN_URL`.
    Done: `check --deploy --fail-level WARNING` with production env exits 0, and a test
    proves the CSP nonce matches the inline script.
12. **Tests and CI.** pytest-django + factory_boy on Postgres; Playwright for one golden path;
    `.github/workflows/ci.yml` runs ruff, the migration check, `check --deploy` and pytest on
    a Postgres service, and builds the image. [testing-ci-deploy.md](references/testing-ci-deploy.md).
    Done: the workflow passes on a pull request.
13. **Deploy.** Docker image (assets stage + uv, non-root, gunicorn) or a PaaS with the same
    three commands: `migrate` as release step, web, `db_worker`. Done: `/health/` returns
    200 on the deployed app, sign-in works over HTTPS, a task runs in the worker.
14. **Hand-off.** README (run, scripts, layout) and runbook (deploy, health, logs, rollback,
    secret rotation, first incident). Done: someone new runs the app from the README alone.

Report at the end: the commands you ran and their exit codes. A step without its check run
is reported as not done.

## Mode 2: Design system

Read [design-system.md](references/design-system.md) and follow its steps: tokens first
(color roles on a 60-30-10 budget, type scale, 4px spacing, radii, light and dark with
`light-dark()`) in `assets/css/app.css`, then atoms → molecules → organisms as partials
included `with … only`, each with a `{% comment %}` contract and its accessibility rules.
The starter's `app.css` and `templates/components/` are the reference implementation.

Done when: no template holds a raw color, an arbitrary size or inline `style=`; every
interactive atom has a visible focus style and a 44px target; every field has a label and
its error is wired to `aria-describedby`; the checklist at the end of design-system.md is
ticked; screenshots of the key pages exist in light and dark.

## Mode 3: Decide

For questions like "HTMX or React?", "should we split a service out?" or "schema or row
multi-tenancy?":

1. Read the matching section of [decisions.md](references/decisions.md).
2. Write down the forces with numbers (users, tenants, requests, data size, team, deadline).
3. Compare at least two options plus "do nothing" on cost to build, run and undo.
4. Recommend one, and name the signal that would make you revisit it.
5. Record it with [templates/adr-template.md](templates/adr-template.md) as
   `docs/adr/NNNN-<slug>.md`.

Done when the ADR names the decision, the rejected options with reasons, the consequences
and a revisit trigger. Decisions that change cost or data handling are proposed to the
person, not applied silently.

## Mode 4: Migrate

Read [migration.md](references/migration.md). The shape of every migration:

1. Baseline: versions, a green test run, `check --deploy` output, and characterization tests
   that pin today's behavior of what you will touch (copy
   [templates/migration-tracker.md](templates/migration-tracker.md)).
2. One view, one model method or one settings block per change. Old and new paths coexist.
3. After each move: the characterization tests pass, the app deploys, the tracker row is
   ticked. Then delete the old code.
4. Schema changes go expand → migrate data → contract, across separate deploys.

Done when the tracker has no open rows, the old path is gone, and the characterization
tests still pass.

## Gotchas found while testing this blueprint

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| `RemovedInDjango2028Warning: The EMAIL_HOST setting is deprecated` | Django 6.1 replaced `EMAIL_*` with `MAILERS` | map the email URL into `MAILERS` as in the starter's settings |
| every test request returns 301 when CI runs with `DJANGO_DEBUG=false` | `SECURE_SSL_REDIRECT` defaults on in production | the autouse fixture in `tests/conftest.py` turns it off |
| `ValueError: Missing staticfiles manifest entry` in tests | manifest storage needs `collectstatic` | tests switch `STORAGES["staticfiles"]` to `StaticFilesStorage` |
| `npm install` adds nothing, build says `tailwindcss` not found | machine has `NODE_ENV=production`, so devDependencies are omitted | asset tools are listed under `dependencies` |
| `{% csrf_token %}` renders empty inside a component | `include … only` drops `csrf_token` | pass `csrf_token=csrf_token`; a test counts the tokens on the page |
| `check --deploy` warns W021 forever | HSTS preload is a domain-wide commitment | silenced unless `DJANGO_HSTS_PRELOAD=true`, by design |
| htmx inline indicator styles blocked by CSP | htmx injects a `<style>` | `<meta name="htmx-config" content='{"includeIndicatorStyles": false}'>` |
| `ruff` RUF012 on `REQUIRED_FIELDS = []` | mutable class attribute | annotate `ClassVar[list[str]]` |
