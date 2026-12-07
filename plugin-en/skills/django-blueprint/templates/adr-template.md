# ADR-NNNN: <the decision, as a short imperative sentence>

- Status: proposed | accepted | superseded by ADR-NNNN
- Date: YYYY-MM-DD
- Deciders: <names or roles>
- Affects: models | services | templates | api | tasks | settings | infra

## Context

Why this has to be decided now: the requirement, the constraint, the number that moved
(users, tenants, requests per minute, rows in the largest table, jobs per day, team size,
deadline). Two to six sentences of facts.

## Options

| Option | Build cost | Run cost | Undo cost | Main risk |
| ------ | ---------- | -------- | --------- | --------- |
| A: …   |            |          |           |           |
| B: …   |            |          |           |           |
| Do nothing |        |          |           |           |

## Decision

We choose <option> because <the one or two reasons that decided it>.

## Consequences

- Easier from now on:
- Harder from now on, and who pays for it:
- Follow-up work (code, migrations, settings, docs, monitoring, tests):
- Data impact (schema changes, backfills, personal data, backups):

## Revisit when

The observable signal that reopens this (e.g. "a mobile app is approved", "queue lag above
five minutes for a week", "more than 500 tenants", "the jobs table is the top write load
in Postgres").
