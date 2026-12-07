# Testing, CI and deploy

## Test layers

| Layer | Tool | What it proves | Starter file |
| ----- | ---- | -------------- | ------------ |
| service | pytest + `db` | rules: trimming, uniqueness, side effects after commit | `test_projects.py` (top) |
| view | Django test client | status, redirect, partial vs page, ownership 404, CSRF tokens rendered | `test_projects.py`, `test_accounts.py` |
| API | DRF `APIClient` | 403/404/409/400, error shape, CSRF enforced | `test_api.py` |
| browser | pytest-playwright + `live_server` | the golden path with real JS and CSS | `e2e/test_smoke.py` |

- Tests run on **Postgres**, never SQLite: constraints with `Lower()`, `iexact`, JSON and
  full-text behave differently.
- factory_boy factories per model; `factory.django.Password` hashes once per declaration.
  Tests create only what they assert on.
- `tests/conftest.py` sets per-test overrides through the `settings` fixture: plain static
  storage, immediate tasks, no SSL redirect, cache cleared.
- Side effects: `django_capture_on_commit_callbacks(execute=True)` + `mail.outbox`.
- e2e is excluded by default (`-m 'not e2e'`). To run: `uv sync --group e2e`,
  `uv run playwright install chromium`, `npm run build`, `uv run pytest -m e2e`. The module
  sets `DJANGO_ALLOW_ASYNC_UNSAFE` because Playwright's sync API runs an event loop.
- Optional and cheap to add: `pytest-xdist` (`-n auto`) when the suite passes a minute;
  `coverage` with a floor on `apps/*/services.py`.

## CI (`.github/workflows/ci.yml`)

Job `test` on a `postgres:18` service, env shaped like production (`DJANGO_DEBUG` unset, a
long CI-only secret, explicit hosts):

1. `uv sync --locked` (fails if `uv.lock` is stale)
2. `ruff check .` and `ruff format --check .`
3. `makemigrations --check --dry-run`
4. `check --deploy --fail-level WARNING`
5. `pytest`

Job `image`: `docker build`, which also runs the Tailwind build and `collectstatic`. Add an
`e2e` job when the golden path matters more than the minute it costs.

## Docker

The starter's `Dockerfile`:

- stage `assets` (Node): `npm ci`, `npm run build` → `static/css/app.css`, `static/vendor/`;
- stage runtime: `python:3.13-slim` + the `uv` binary, `uv sync --locked --no-dev` into
  `/opt/venv`, copy code and built assets, `collectstatic` with throwaway env, non-root user,
  `gunicorn config.wsgi` on port 8000.

Processes from one image:

| Process | Command |
| ------- | ------- |
| release (once per deploy, before traffic) | `python manage.py migrate --noinput` |
| web | image default (`gunicorn config.wsgi --bind 0.0.0.0:8000 --workers 3`) |
| worker | `python manage.py db_worker` |

Gunicorn workers: start with `2 × CPU + 1` sync workers; set `--timeout` above your slowest
legitimate request and move anything slower to a task. ASGI only when you have async
views: `gunicorn config.asgi -k uvicorn_worker.UvicornWorker` (the `uvicorn-worker`
package) or `uvicorn config.asgi:application --workers N`.

## PaaS option

Any platform that runs a Dockerfile (or a Python buildpack) works with the same three
processes. Checklist per platform:

- set env vars from the README; generate `DJANGO_SECRET_KEY` with
  `python -c "import secrets; print(secrets.token_urlsafe(64))"`;
- release/pre-deploy command: `python manage.py migrate --noinput`;
- a second service (worker type) with `python manage.py db_worker`;
- health check path `/health/`. If the platform probes with an internal host name or IP,
  add that host to `DJANGO_ALLOWED_HOSTS` or the probe gets 400;
- managed Postgres with backups and point-in-time recovery turned on;
- `CACHE_URL` to a managed Redis when you run more than one web process.

## Runbook essentials (keep in the README)

Deploy, health, logs, rollback (previous image; migrations are backward compatible),
secret rotation (`SECRET_KEY_FALLBACKS` for one session lifetime), restoring a database
backup into a staging copy, first-incident checklist.
