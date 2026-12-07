# ADR-NNNN: <the decision as a short imperative sentence>

- Status: proposed | accepted | superseded by ADR-NNNN
- Date: YYYY-MM-DD
- Deciders: <names or roles>
- Affects: web | api | shared | infra

## Context

What forces this decision now: the requirement, the constraint, the number that changed
(clients of the API, tenants, requests per second, team size, deadline). Facts, two to six
sentences.

## Options

| Option | Build cost | Run cost | Undo cost | Main risk |
| ------ | ---------- | -------- | --------- | --------- |
| A: …   |            |          |           |           |
| B: …   |            |          |           |           |
| Do nothing |        |          |           |           |

## Decision

We choose <option> because <the one or two reasons that decided it>.

## Consequences

- Becomes easier:
- Becomes harder, and who pays:
- Follow-up work (code, docs, monitoring, tests):
- Contract impact (`packages/shared`, OpenAPI, SPA client):

## Revisit when

The observable signal that reopens this (e.g. "a mobile client is approved", "p95 of
GET /projects above 500 ms for a week", "a third team starts committing to the API").
