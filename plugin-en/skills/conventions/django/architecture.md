# Django — structure and configuration

Detail of the layers described in `GUIDE.md`. Loads on demand.

## Folder structure

Use `apps/` as an umbrella folder to separate the domain from infrastructure.

```
apps/
  <domain>/
    services/      # isolated business logic, always in functions
    api/
      views.py
      urls.py
      serializers/
```

**The rule that does not break:** `services/` never imports anything from `api/`.
The dependency always points from the outside in — the transport knows the domain,
the domain does not know the transport.

## Settings

Centralized and typed, through `django-environ` or `pydantic-settings`. No loose
`os.environ` scattered through the code.

## Where each thing happens

| I need to... | It goes in |
|---|---|
| Authenticate and authorize the request | View |
| Validate the payload's format | Serializer |
| Validate against the system's state | Service |
| Open a transaction | Service |
| Send an email, a webhook, a queue message | `transaction.on_commit()` inside the service |
| Query or write | Model / QuerySet, called by the service |
