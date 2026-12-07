# Acme (Django starter)

Django 6.1 · Postgres · server-rendered templates with HTMX and Tailwind v4 · a DRF API on
the same services · Django Tasks with a database worker.

## Run it

```bash
cp .env.example .env              # set DATABASE_URL to your local Postgres
uv sync                           # Python 3.13 + dependencies from uv.lock
npm install && npm run build      # static/css/app.css and static/vendor/htmx.min.js
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

`npm run dev` rebuilds the CSS on save. With `TASKS_BACKEND` set to the immediate backend
(the `.env.example` default), tasks run inline; to try the real queue, remove that line and
run `uv run python manage.py db_worker` in a second terminal.

## Scripts

| Command | What it does |
| ------- | ------------ |
| `uv run pytest` | unit + integration tests on Postgres (e2e excluded) |
| `uv run pytest -m e2e` | browser test; needs `uv sync --group e2e`, `uv run playwright install chromium` and built assets |
| `uv run ruff check . && uv run ruff format --check .` | lint and format |
| `uv run python manage.py makemigrations --check --dry-run` | fails if a model change has no migration |
| `uv run python manage.py check --deploy --fail-level WARNING` | security checklist, run with production env |

## Layout

```
config/            settings (all env-driven), urls, wsgi, asgi
apps/core/         DomainError, DRF exception handler, /health/
apps/accounts/     email-login User, signup service, throttled login, welcome-email task
apps/projects/     models, selectors (reads), services (writes), views (HTML + HTMX), api/ (DRF)
templates/         base.html, components/atoms|molecules|organisms, one folder per app
assets/css/app.css Tailwind v4 entry with the design tokens
tests/             pytest-django + factory_boy; e2e/ with Playwright
```

## Runbook

- **Deploy**: build the `Dockerfile`; run `python manage.py migrate --noinput` as the release
  step, then start the web process (the image default: gunicorn on port 8000) and one
  `python manage.py db_worker` process. Required env: `DJANGO_SECRET_KEY`, `DATABASE_URL`,
  `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS`, `DJANGO_ADMIN_URL`, `EMAIL_URL`.
- **Health**: `GET /health/` returns `{"status": "ok"}` after touching the database; it is
  exempt from the HTTPS redirect so internal probes work.
- **Logs**: one line per record on stdout; gunicorn access log on stdout. Set `LOG_LEVEL`.
- **Rollback**: redeploy the previous image. Migrations are additive (expand, then contract
  in a later release), so the previous image still runs on the new schema.
- **Rotate the secret key**: put the new key in `DJANGO_SECRET_KEY` and the old one in
  `SECRET_KEY_FALLBACKS` (add the setting) for one session lifetime, then remove it.
- **First incident**: check `/health/`, the error rate in the logs, the worker's queue
  (the `django_tasks_database` app's table), then the last deploy.
