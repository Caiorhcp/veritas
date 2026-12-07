# Django / DRF — house conventions

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

## Philosophy

Business logic must be isolated and testable outside any transport layer (HTTP,
Celery). The Django framework is a tool to be leveraged, never the owner of the
domain.

## Technologies

- **API**: Django REST Framework (DRF)
- **Database**: Django's native ORM and migrations
- **Authentication**: SimpleJWT for DRF
- **Packages**: an environment managed with `uv`

## Layers

`Request → View → Serializer → Service → Model`

- **View**: HTTP orchestration. Authenticates, calls the serializer and the
  service, shapes the response. Decides nothing.
- **Serializer**: validates format and shape. Never queries another table, never
  triggers a side effect.
- **Service**: business logic. Validation that depends on the system's state,
  transactions, side effects. Always functions.
- **Model**: data access.

The `services/` layer never imports anything from `api/`.

## Prohibitions (violation = error)

- **Business logic in `views.py` or `serializers.py`** — delegate to the service.
- **A serializer validator querying the database** — if it depends on state, it
  is a service.
- **`@transaction.atomic` in a view** — side effects go in
  `transaction.on_commit()`.
- **A DRF exception raised directly from the service** — create a domain
  exception and translate it in a central handler.
- **The default `User` without a custom `AUTH_USER_MODEL`** — and, for JWT, no
  complex logic directly in the simplejwt view.
- **Logic in the admin's `save_model()`** — the admin also delegates to the service.

## Additional resources

- Folder structure and configuration: [architecture.md](architecture.md)
- Template front end (components, forms in the template, HTMX, Alpine): guide
  [django-templates](../django-templates/GUIDE.md)

## Origin

Ported from `scaffold/stacks/django.py` in Veritas v1, where it lived as a string
inside Python. Here it is data: the team edits it through a PR and adding a stack
does not require a deploy.
