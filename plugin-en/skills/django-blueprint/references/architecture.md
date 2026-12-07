# Architecture

## Where each thing lives

| I need to… | It goes in | Never in |
| ---------- | ---------- | -------- |
| authenticate, authorize, pick a template or status code | view / API view | service |
| check the shape of input (type, length, required) | form / serializer | service only |
| check a rule that depends on stored data ("name already used") | service | form `clean_*`, serializer `validate_*` |
| open a transaction | service (`@transaction.atomic`) | view |
| send email, call a webhook, enqueue a task | `transaction.on_commit` inside the service | `save()`, signals, views |
| read data for a screen or endpoint | selector returning a queryset | view building its own `filter()` |
| a derived value of one row (`is_archived`) | model `@property` | template logic |
| a workflow across rows or models | service | model method, `save()` override, admin `save_model` |

## Selectors

- A selector takes the actor (`user`, or `tenant`) first and returns a `QuerySet`, so the
  caller can still `select_related`, slice or paginate.
- Every object URL loads through a selector: `get_object_or_404(projects_for(request.user), pk=pk)`.
  A foreign id then gives 404, not 403, and leaks nothing.
- Name them by what they return: `projects_for(user)`, `open_invoices_for(tenant)`.

## Services

- Plain functions with keyword-only arguments: `create_project(*, owner, name)`. No classes
  unless there is state to hold.
- They return model instances or plain values, and raise `DomainError` subclasses with a
  stable `code` (`project_name_taken`). HTML views put the message on the form; the DRF
  handler turns it into `{"error": {"code", "message"}}` with the class's `status`.
- A service never receives `request`. Pass what it needs (user, ip) explicitly.
- Start with one `services.py` per app; split into a `services/` package by sub-domain when
  it passes a few hundred lines. The rule (no imports from views or `api/`) does not change.

## Models

- Constraints belong to the database: `UniqueConstraint` (with `Lower()` for
  case-insensitive), `CheckConstraint`, `on_delete` chosen on purpose. Services check first
  for a friendly message; the constraint is the guarantee under concurrency.
- `TextChoices` for status fields; `created_at`/`updated_at` on every table.
- No business workflows in `save()` and no signals for your own models: both hide side
  effects from the reader. Signals are for reacting to third-party models.
- Fetch related data on purpose: `select_related`/`prefetch_related` in the selector. Django
  6.1 adds `QuerySet.fetch_mode()`; `FETCH_PEERS` batches lazy loads and `FETCH_RAISE`
  turns an accidental N+1 into an error, useful in tests.

## Tasks

- `apps/<x>/tasks.py`, decorated with `@task` from `django.tasks`. Arguments are ids and
  plain values (they are serialized); the task loads fresh rows itself.
- Tasks are idempotent: running twice must not send two invoices. Store a marker or check
  state first.

## Apps

- One Django app per bounded part of the domain (`accounts`, `billing`, `projects`), inside
  `apps/`. Cross-app calls go through the other app's services or selectors, never its
  views or private helpers.
- `apps/core` holds only cross-cutting pieces (errors, health, base classes). If it grows a
  domain concept, that concept wants its own app.

## Naming

- URLs: namespaced (`app_name = "projects"`), names are verbs or nouns of the screen
  (`projects:list`, `projects:archive`). Templates mirror apps: `templates/projects/list.html`.
- Partials and components start with `_`. Partials defined inside a page use kebab-case
  names (`project-section`).
