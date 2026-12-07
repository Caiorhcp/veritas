# ADR-NNNN: <the decision as a short imperative sentence>

- Status: proposed | accepted | superseded by ADR-NNNN
- Date: YYYY-MM-DD
- Deciders: <names or roles>
- Affects: app code | native layer | build & release | API contract | store listing

## Context

The forces behind this decision now: the requirement or constraint, and the numbers
(share of sessions offline, native SDKs required, release cadence, team size, platforms,
deadline). Facts only, two to six sentences.

## Options

| Option | Build cost | Run cost | Undo cost | Native / store impact | Main risk |
| ------ | ---------- | -------- | --------- | --------------------- | --------- |
| A: …   |            |          |           |                       |           |
| B: …   |            |          |           |                       |           |
| Do nothing |        |          |           |                       |           |

"Native / store impact": does it change the fingerprint (new build required), add a permission
or a privacy label entry, or need a store review?

## Decision

We choose <option> because <the one or two reasons that decided it>.

## Consequences

- Becomes easier:
- Becomes harder, and who pays:
- Follow-up work (code, config plugins, tests, Maestro flows, docs):
- Release impact (new build before updates? new permission strings? privacy labels?):

## Revisit when

The observable signal that reopens this (e.g. "a vendor SDK without a config plugin is
required", "more than 20% of sessions start offline", "the web app adopts Expo Router").
