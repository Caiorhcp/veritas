# Verified facts

What this blueprint was checked against, how, and what was not checked. When the installed
package's own docs or source disagree with this file, the package wins.

## Versions the starter was tested with (2026-12-02, Windows 11, Postgres 18)

| Package | Version | How it was checked |
| ------- | ------- | ------------------ |
| Python | 3.13 (uv-managed) | `uv sync`, all commands below |
| django | 6.1.4 | migrate, `check --deploy`, 24 tests, `collectstatic` |
| djangorestframework | 3.18.3 | 6 API tests (session auth, CSRF, pagination, exception handler); PyPI classifiers list Django 6.1 |
| django-environ | 0.14.0 | `env.db`, `env.cache` (`redis://` → `django.core.cache.backends.redis.RedisCache`), `env.email_url` mapped to `MAILERS` |
| django-tasks-db | 0.13.0 | `django_tasks_db.DatabaseBackend` and the `db_worker` / `prune_db_task_results` commands exist in the installed package; its migrations applied on Postgres 18 |
| django-htmx | 1.29.0 | `request.htmx` branches covered by tests |
| whitenoise | 6.12.0 | `CompressedManifestStaticFilesStorage` + `collectstatic` with production env |
| psycopg | 3.3.9 | all tests on a throwaway Postgres 18 cluster |
| gunicorn | 27.0.1 | installed only (does not run on Windows) |
| pytest / pytest-django / factory-boy | 9.2 / 4.14 / 3.3.3 | 24 passed, 1 skipped (e2e) |
| ruff | 0.17.6 | `ruff check` and `ruff format --check` clean |
| tailwindcss / @tailwindcss/cli | 4.3.5 | `npm run build`; output contains token utilities and `light-dark()` |
| htmx.org | 2.0.11 | copied into `static/vendor/` by the build script |

Commands run on the starter, all exit 0: `uv sync`, `makemigrations` (initial),
`migrate`, `pytest` (with `.env`, and again with production-like env and no `.env`),
`ruff check .`, `ruff format --check .`, `makemigrations --check --dry-run` ("No changes
detected"), `check --deploy --fail-level WARNING` with production env ("no issues (1
silenced)": W021), `npm install`, `npm run build`, `collectstatic --noinput`. Without
`DJANGO_SECRET_KEY`, startup fails with "Set the DJANGO_SECRET_KEY environment variable".

## Read in the official docs (docs.djangoproject.com, 6.1)

- Django 6.1 supports Python 3.12 to 3.15; adds model field fetch modes
  (`QuerySet.fetch_mode`, `FETCH_ONE`/`FETCH_PEERS`/`FETCH_RAISE`) and a `csp_nonce_attr`
  tag (release notes; the starter uses `nonce="{{ csp_nonce }}"` instead).
- `MAILERS` replaces `EMAIL_BACKEND` and the `EMAIL_*` settings (deprecated, removal named
  "Django 2028"); the warnings were observed in the first test run. The test runner swaps
  `MAILERS` for the memory backend. SMTP option names were read from the installed
  `EmailBackend.__init__` (host, port, username, password, use_tls, use_ssl, timeout).
- Tasks framework: Django ships only the immediate and dummy backends, "for development
  and testing only"; production needs a third-party backend and worker.
- CSP: `SECURE_CSP`, `SECURE_CSP_REPORT_ONLY`, `CSP.*` constants including `UNSAFE_EVAL`.
- Template partials: `{% partialdef %}` / `{% partial %}` and `template.html#name` rendering
  (used by the starter and covered by tests).

## Not verified

- **Playwright e2e** (`tests/e2e/test_smoke.py`): written, skipped (no `playwright` installed).
- **Dockerfile**: not built (no Docker daemon used). `ghcr.io/astral-sh/uv:0.13` and
  `node:24-slim` tags are from memory. gunicorn was not started (Windows).
- **GitHub Actions workflow**: not run on GitHub; `actions/checkout@v5` and
  `astral-sh/setup-uv@v7` versions are from memory.
- **S3 storage** branch (`storages.backends.s3.S3Storage` options): not installed or run.
- **Redis cache**: only the backend mapping was checked, no Redis server was used.
- **Login throttle behind a proxy**: tested with the test client's `REMOTE_ADDR` only.
- **Late custom user model** procedure in migration.md: a known community path, not
  rehearsed for this blueprint.
- **Library pointers** not installed: django-allauth (65.x, PyPI lists Django 6.1),
  djangorestframework-simplejwt, drf-spectacular, django-cors-headers, django-axes,
  django-otp, python-json-logger, django-cotton (2.9.0 on PyPI, not tested), Celery 5.7,
  Django-Q2 1.11, django-tenants, uvicorn-worker, `@alpinejs/csp`.
- The htmx behaviors cited (no swap on 4xx/5xx in htmx 2, `includeIndicatorStyles`) are
  from htmx documentation as remembered, not re-read; no browser was run.

## Other versions

- **Django 5.2 LTS**: no `django.tasks` (use the `django-tasks` backport package, same API),
  no built-in partials (`django-template-partials` package), no built-in CSP
  (`django-csp`), and `EMAIL_*` settings instead of `MAILERS`. Everything else applies.
- **Django 6.0**: everything except `MAILERS` (use `EMAIL_*`) and fetch modes.
- **Python 3.12**: works with Django 6.x; change `requires-python` and ruff's `target-version`.
- **pip instead of uv**: `pip install -e .` is not needed (`package = false`); export with
  `uv export --no-hashes > requirements.txt` or list the dependencies from `pyproject.toml`.
