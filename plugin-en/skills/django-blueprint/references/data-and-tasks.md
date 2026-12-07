# Data and background tasks

## Postgres

- `DATABASE_URL` → `env.db()`; `CONN_MAX_AGE=60` with `CONN_HEALTH_CHECKS=True` for
  persistent connections under gunicorn sync workers. Django's psycopg connection pool
  (`OPTIONS: {"pool": True}`) is the alternative; it cannot be combined with
  `CONN_MAX_AGE`. Behind PgBouncer in transaction mode, use neither, and set
  `DISABLE_SERVER_SIDE_CURSORS=True`.
- Constraints in the schema (`UniqueConstraint`, `CheckConstraint`, foreign keys). Indexes
  for every filter a selector applies to a large table (`Meta.indexes`).
- Money in `DecimalField`; time in UTC (`USE_TZ=True`); ids `BigAutoField`, or `UUIDField`
  when ids are exposed and must not be guessable.

## Migrations

- Generate, read (`sqlmigrate app 0007`), commit. CI runs
  `makemigrations --check --dry-run`, so a model change without a migration fails the build.
- Release order: `migrate` runs before the new code takes traffic, so every migration must
  be compatible with the **previous** code too:
  - add a column nullable or with a database default (`db_default=`), backfill, then make it
    required in a later release;
  - rename = add new, write both, backfill, switch reads, drop old (four deploys);
  - drop a column only after a release where no code reads it.
- Large tables: `AddIndexConcurrently` (from `django.contrib.postgres.operations`) in a
  migration with `atomic = False`; data backfills in batches in a task or command, not in a
  migration that locks the table.
- Squash only when startup time hurts; never edit a migration that has run in production.

## Background tasks

Django 6.0 added the Tasks framework (`django.tasks`): `@task` defines, `.enqueue()` queues.
Django ships only the **immediate** backend (runs at once, for dev and tests) and the
**dummy** backend (stores, never runs). Production needs a backend that persists and a
worker. The starter uses `django-tasks-db` (`django_tasks_db.DatabaseBackend`, worker
`manage.py db_worker`), so the queue is a Postgres table: no broker to run.

```python
@transaction.atomic
def register_user(*, email, password):
    user = User.objects.create_user(email=email, password=password)
    transaction.on_commit(lambda: send_welcome_email.enqueue(user_id=user.pk))
    return user
```

- Always enqueue in `on_commit`: a task enqueued inside a transaction that rolls back would
  run against rows that do not exist.
- Test with `django_capture_on_commit_callbacks(execute=True)` and the immediate backend.
- Run at least one worker process per queue; watch its lag. Prune old results with the
  package's `prune_db_task_results` command on a schedule.

| Need | Pick |
| ---- | ---- |
| emails, webhooks, thumbnails, a few thousand jobs a day | Django Tasks + `django-tasks-db` |
| periodic jobs (cron-like) | platform cron calling a management command; or Celery beat / Django-Q2 schedules |
| high throughput, priorities across many queues, chords and chains, Redis already in place | Celery (+ `django-celery-beat`) |
| simple cron + queue in the ORM, admin UI | Django-Q2 |

Write tasks against `django.tasks` even if you later switch: the call sites
(`task.enqueue()`) stay; only `TASKS["default"]["BACKEND"]` and the worker command change,
provided a backend for your queue exists. Celery has its own decorator, so moving to it
means touching every task definition.

## Uploads and media

- `STORAGES["default"]` on S3-compatible storage in production (`django-storages`, the `s3`
  extra): no files on the container disk, which disappears on redeploy.
- `file_overwrite=False`, private bucket, `querystring_auth=True` (signed URLs) for user
  files; a separate public bucket or prefix for public assets.
- Validate size and type in the form or serializer (check content, not only the extension);
  generate names server-side (`upload_to` with a uuid).
- Large files from browsers: presigned POST straight to the bucket, then a service records
  the key. Process images in a task.

## Search

Start with Postgres: `icontains` for small tables, `django.contrib.postgres.search`
(`SearchVector`, `SearchRank`, a `GinIndex` on a stored vector) for full text, `pg_trgm`
for typo tolerance. Move to a search engine when relevance tuning, facets at scale or
cross-entity search becomes the product. Record it as an ADR.
