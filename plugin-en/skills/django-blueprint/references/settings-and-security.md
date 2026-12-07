# Settings and security

## One settings module, driven by env

- `config/settings.py` reads every environment-specific value with `django-environ`. Dev and
  prod differ only in env; there is no `settings/prod.py` to drift.
- Required values (`DJANGO_SECRET_KEY`, `DATABASE_URL`) have no default, so a missing one
  fails at import with the variable's name. Defaults are the **production-safe** value
  (`DEBUG=False`, SSL redirect on); `.env.example` flips them for development.
- Validate what env cannot type: the starter raises `ImproperlyConfigured` for a secret key
  shorter than 50 characters or starting with `django-insecure` when `DEBUG` is off.
- Read `.env` only if it exists; real environment variables win. Containers get env from
  the platform, never a baked `.env`.
- Tests override per test with pytest-django's `settings` fixture, not a third settings file.

| Variable | Default | Notes |
| -------- | ------- | ----- |
| `DJANGO_DEBUG` | false | |
| `DJANGO_SECRET_KEY` | required | 50+ random chars in production |
| `DATABASE_URL` | required | `postgres://user:pass@host:5432/db` |
| `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS` | dev hosts / empty | origins include the scheme |
| `DJANGO_ADMIN_URL` | `admin/` | set a non-obvious path in production |
| `CACHE_URL` | `locmemcache://` | `redis://…` maps to Django's built-in `RedisCache` |
| `TASKS_BACKEND` | `django_tasks_db.DatabaseBackend` | dev uses the immediate backend |
| `EMAIL_URL` | `consolemail://` | `smtp+tls://user:pass@host:587`, mapped into `MAILERS` |
| `AWS_STORAGE_BUCKET_NAME` | empty | switches media to S3 (install the `s3` extra) |

## Email in Django 6.1

`EMAIL_BACKEND`, `EMAIL_HOST` and friends are deprecated in 6.1 in favor of `MAILERS`
(a dict like `DATABASES`, with `BACKEND` and `OPTIONS`). The starter parses `EMAIL_URL`
with django-environ and maps host, port, username, password, `use_tls`/`use_ssl` into
`MAILERS["default"]["OPTIONS"]`. On Django 5.2 or 6.0, use the old settings directly
(`vars().update(env.email_url(...))`).

## The `check --deploy` checklist

Run with production env: `python manage.py check --deploy --fail-level WARNING`. The
starter passes with no warnings because it sets:

- `DEBUG=False`, a strong `SECRET_KEY`, explicit `ALLOWED_HOSTS`.
- `SECURE_SSL_REDIRECT`, `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")`
  (only correct behind a proxy that overwrites that header; every PaaS and load balancer
  in front of the app should), `SECURE_REDIRECT_EXEMPT` for `/health/`.
- `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`.
- HSTS: 30 days with subdomains. Raise to a year once stable. `SECURE_HSTS_PRELOAD` is opt-in
  and W021 is silenced only while it is off.
- `X_FRAME_OPTIONS = "DENY"` and CSP `frame-ancestors 'none'`.

## Content Security Policy (Django 6.0+)

`django.middleware.csp.ContentSecurityPolicyMiddleware` + `SECURE_CSP` with constants from
`django.utils.csp.CSP`. With `CSP.NONCE` in `script-src` and the
`django.template.context_processors.csp` processor, templates write
`<script nonce="{{ csp_nonce }}">`; Django 6.1 also offers a `csp_nonce_attr` tag. Rules:

- No inline event handlers (`onclick=`), no `hx-on`, no `javascript:` URLs.
- Alpine's standard build evaluates strings and needs `'unsafe-eval'`; use the CSP build
  (`@alpinejs/csp`) or keep Alpine out, as the starter does.
- Start with `SECURE_CSP_REPORT_ONLY` on an existing site, read the reports, then enforce.

## Login throttling and the client IP

The starter counts failed logins per `REMOTE_ADDR` in the cache. Behind a proxy,
`REMOTE_ADDR` is the proxy unless the server sets it from the trusted forwarded header
(gunicorn's `--forwarded-allow-ips`, or a middleware that trusts exactly one hop). Never
take the first `X-Forwarded-For` value blindly: clients can forge it. For lockout policies,
per-account limits and audit, use `django-axes`.

## Admin hardening

- Non-obvious `DJANGO_ADMIN_URL`; staff accounts only for people who need it; 2FA via
  allauth's MFA or `django-otp` when the admin can see personal data.
- `ModelAdmin` delegates writes to services (override `save_model` only to call one).
- `raw_id_fields`/`autocomplete_fields` for foreign keys to large tables;
  `list_select_related` to avoid N+1 in the changelist.

## Logging

Stdout only, one record per line, level from `LOG_LEVEL`. Log ids, never emails, tokens or
request bodies. For JSON lines, swap the formatter (e.g. `python-json-logger`) without
touching call sites. Errors in production: send to your error tracker through its Django
integration rather than `ADMINS` email.

## Caching

`CACHE_URL=redis://…` in production (also backs the login throttle and DRF throttles across
processes; locmem is per process). Cache selectors' results with explicit keys and short
timeouts; the per-view cache is rarely right for pages with a logged-in user.
