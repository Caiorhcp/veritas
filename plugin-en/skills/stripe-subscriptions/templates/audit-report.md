# Stripe billing audit — <product> — <YYYY-MM-DD>

Code at commit `<sha>` · Stripe API version pinned: `<version or account default>` ·
Stack: <Next.js / NestJS / Django / Hono> · Mode reviewed: test only.

## Summary

| Severity | Count | Items |
|---|---|---|
| P0 money or access without paying / paid without getting | n | |
| P1 wrong state under retries, ordering, delayed payments | n | |
| P2 robustness and operations | n | |
| P3 hygiene | n | |

## Invariants

| # | Invariant | Verdict | Where |
|---|---|---|---|
| 1 | Server picks the price | holds / broken | `file:line` |
| 2 | Webhook fulfills | | |
| 3 | Signature on raw body | | |
| 4 | Idempotent twice (event id + business key, same transaction) | | |
| 5 | Order-independent (sync current state) | | |
| 6 | Entitlements read locally, reconciled | | |
| 7 | Credits ledger with atomic spend | | |

## Findings

### B-01 [P0] <title>
- Where: `<file:line>`
- What happens: <fact, with the sequence that triggers it>
- Invariant: <n>
- Fix: <change; template or reference section>
- Test: <the test that fails before and passes after>
- Status: open / fixed in `<commit>`

## Repair (past damage)

| Suspect | Query used | Count | Proposed adjustment | Approved by |
|---|---|---|---|---|
| Duplicate grants per checkout session | | | | |
| Grants without a paid session | | | | |
| Payments at amounts outside the catalog | (Stripe Dashboard/API export) | | | |

Adjustments are written only after approval, as `adjustment` ledger entries.

## Events

| Event subscribed (Dashboard/CLI) | Handler | Idempotency key | OK? |
|---|---|---|---|

## Test checklist status

(From `templates/test-checklist.md`.)

## For a person to do

- Env vars to set (names only): …
- Dashboard: webhook endpoint events, portal settings, payment methods, Billing
  retry settings.
- Decisions: grace period for `past_due`, refund policy for spent credits,
  proration on upgrade/downgrade.
