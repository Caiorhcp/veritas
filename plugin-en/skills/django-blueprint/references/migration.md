# Migration and refactoring

Every migration here is incremental: main stays deployable after each step, old and new
paths coexist until the tracker row is closed. Copy `templates/migration-tracker.md` first.

## Baseline

1. Versions (`python -m django --version`, `pip list` or `uv pip list`), Python version.
2. A green test run, however small. No tests: write characterization tests first, for the
   screens and endpoints you will touch: status code, key content, side effects (rows
   created, emails in `mail.outbox`). They pin today's behavior, bugs included.
3. `check --deploy` output with production env, saved in the tracker.
4. Error rate and slowest endpoints from logs or APM, if any exist.

## Fat views and fat models → services

For one view at a time:

1. Characterization test for the view (GET and POST paths).
2. Extract the reads into a selector (`things_for(user)`); the view calls it. Test passes.
3. Extract the write path into a service with keyword-only arguments; move the
   `transaction.atomic` and side effects into it, wrapping side effects in `on_commit`.
   Raise `DomainError` instead of returning error strings or `HttpResponse`.
4. The view shrinks to: auth, form, call, render or redirect. Test passes; deploy.
5. Model methods that orchestrate several models or send email move into services the same
   way; the old method calls the service until callers are migrated, then goes away.
6. Signals on your own models: replace with explicit calls in the service, one signal per PR.

## Settings mess → one env-driven module

1. List every setting that differs between environments (diff the files, grep `os.environ`).
2. Create the env variable for each, with the production value as default only when it is
   safe (`DEBUG=False`), required otherwise.
3. Make `settings/prod.py` read env; deploy. Then collapse `base/dev/prod` into one module,
   keeping the old module names as one-line imports until every `DJANGO_SETTINGS_MODULE`
   (CI, Docker, PaaS, cron, IDE) is switched.
4. Run `check --deploy` with production env after each step and compare with the baseline.

## Django upgrades

- One feature release at a time on the supported path (e.g. 4.2 LTS → 5.0 → 5.1 → 5.2 LTS →
  6.0 → 6.1). Before each hop: run tests with `python -Wd` (or pytest's `-W error::DeprecationWarning`
  for Django's warnings) on the current version and fix every deprecation, then bump.
- Read the release notes' "Backwards incompatible changes" and "Features removed" for the
  target. Check every third-party package's support for the target first.
- Notable for 6.x: Python 3.12+ required; built-in template partials, CSP and Tasks
  (6.0); `MAILERS` replaces the `EMAIL_*` settings, model field fetch modes (6.1).
- Run `makemigrations` after each bump: new Django versions sometimes produce migrations
  for unchanged models (choices, defaults); commit them on their own.

## Custom user model, late

The swap Django warns about. Pick the cheapest route that meets the need:

1. **Only need extra fields**: a `Profile` model with `OneToOneField(User)`. No swap.
2. **Need the swap** (email login, different table): the known path is
   - create `accounts.User(AbstractUser)` with `Meta.db_table = "auth_user"` so it adopts
     the existing table, then `makemigrations accounts` and compare `sqlmigrate` with the
     real tables (the groups and permissions join tables have different default names:
     rename them or map them);
   - set `AUTH_USER_MODEL = "accounts.User"`; replace every
     `from django.contrib.auth.models import User` with `get_user_model()` or
     `settings.AUTH_USER_MODEL`;
   - on each existing database, record the new migration as applied without running it
     (`migrate accounts --fake`), and update `django_content_type` so the `auth.user` row
     becomes `accounts.user` (keeps permissions and admin log entries);
   - afterwards, change fields (email unique, drop username) in normal expand/contract steps.
   Rehearse on a copy of production data; take a backup; plan a maintenance window. Do not
   attempt it without a restore you have tested.

## Schema changes on a live database

Expand → migrate data → contract, as separate deploys (see data-and-tasks.md). Backfills
run in batches from a management command or task, with progress logged and resumable.

## Templates to HTMX, or templates to an API

- Add HTMX to one screen: wrap its fragment in `{% partialdef %}`, add `hx-*` to the form,
  branch on `request.htmx` in the view. The no-JS path keeps working.
- Expose an API: DRF views over the services you extracted. If services do not exist yet,
  extract them first; never build the API by calling the HTML views.

## Done

Tracker with no open rows; old code paths deleted; characterization tests still green;
`check --deploy` no worse than the baseline.
