---
name: stripe-subscriptions
description: Use when building, reviewing or debugging Stripe billing in a web app - subscriptions, plans, one-off credit packs or prepaid credits, Stripe Checkout or Elements, webhooks (signature verification failing, duplicate or out-of-order events, raw body issues), entitlements and access after payment, credits double-spend, customer portal, upgrades, downgrades and proration, cancellation, failed payments and dunning, refunds and disputes, test mode with the Stripe CLI and test clocks, going live, or Brazil specifics (BRL, Pix, boleto, NFS-e). Next.js App Router first, with NestJS, Django and Hono notes.
license: MIT
metadata:
  escopo: specialist
  author: Caio Gonçalves
  summary: Build or audit Stripe subscriptions plus one-off credits the way that survives production - verified webhooks, idempotent fulfillment, atomic credit ledger, entitlements, lifecycle and Brazil notes.
  tags:
  - stripe
  - subscriptions
  - billing
  - payments
  - webhooks
  - credits
  - saas
  - nextjs
  - nestjs
  - django
  - hono
  - pix
  - boleto
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Stripe subscriptions and credits

You build or audit a Stripe integration that sells **subscriptions** and/or
**one-off credits**, so that money and access stay consistent when webhooks
arrive twice, late, out of order, or while two requests race for the last credit.

Stripe facts in this skill were checked against docs.stripe.com on 2026-11-30.
Stripe changes often (API versions, CLI flags, event formats): when the person's
pinned API version or SDK differs, open the linked page and follow it.

## Guardrails

- **Test mode only.** You work with sandbox/test keys (`sk_test_`, `rk_test_`)
  through environment variables. Live keys, live webhooks and live prices are set
  by a person; you write the checklist for them
  ([go-live](references/testing-and-go-live.md#going-live)).
- Secret values never appear in code, logs, commits or chat: refer to env var
  names (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`).
- Changes to how much people pay (prices, proration policy, refunds of credits
  already spent) are business decisions: propose, don't pick silently.

## The seven invariants

Every integration you touch must satisfy these. In an audit, each one is a
section of the report; when building, each one is a test.

1. **The server picks the price.** The client sends a plan or pack *key* from an
   allowlist; the server maps it to a Price (by env var or `lookup_key`). Amount,
   currency and credits never come from the browser.
2. **The webhook fulfills.** Access and credits are granted from verified webhook
   events, never from the `success_url` redirect or a client call. The landing
   page may call the same fulfill function, which is safe because of 4.
3. **Signature on the raw body.** Verify `Stripe-Signature` against the exact
   bytes received, before any JSON parsing; reject with 400 on failure.
4. **Idempotent twice.** Dedupe by `event.id` in the same database transaction as
   the effects, *and* key each effect by its business object (checkout session id,
   invoice id, refund id), because Stripe can emit two different events for one
   change.
5. **Order-independent.** Never assume event order. For subscription state, fetch
   the current object from Stripe (or treat the event as a "something changed"
   ping) and upsert the whole state.
6. **Entitlements are read locally.** Requests check access from your own tables,
   kept in sync by webhooks and a reconcile job; no Stripe API call per page view.
7. **Credits are a ledger with an atomic spend.** Append-only ledger with a unique
   source key per entry, a balance with `CHECK (balance >= 0)`, and a conditional
   `UPDATE … WHERE balance >= n` for spending. Read-then-write in application
   code is a double-spend bug.

## Workflow

### Building

1. **Model the catalog** — products, recurring prices, credit packs, lookup keys,
   Checkout vs Elements, customer ↔ user mapping:
   [`references/modelling-and-checkout.md`](references/modelling-and-checkout.md).
   Done when: every plan and pack has a Price referenced from server code only, and
   each user maps to at most one Customer.
2. **Schema** — copy and adapt [`templates/schema.sql`](templates/schema.sql)
   (customers, processed events, subscriptions cache, credit balances and ledger).
3. **Webhook** — raw body per framework, dedupe, event list, ordering:
   [`references/webhooks.md`](references/webhooks.md). Next.js template:
   [`templates/nextjs/webhook-route.ts`](templates/nextjs/webhook-route.ts) and
   [`templates/nextjs/handle-event.ts`](templates/nextjs/handle-event.ts).
   Done when: every event type you subscribe to has a handler, every handler is
   idempotent, and unknown types return 200.
4. **Checkout and portal** — server action template:
   [`templates/nextjs/billing-actions.ts`](templates/nextjs/billing-actions.ts).
5. **Entitlements and credits** — access rules, ledger, spend, refunds and
   disputes: [`references/entitlements-and-credits.md`](references/entitlements-and-credits.md),
   code in [`templates/credits.ts`](templates/credits.ts). Tests to copy:
   [`templates/tests/`](templates/tests/) (event handling and credits on in-process
   PostgreSQL via PGlite, plus a real-Postgres concurrency test).
6. **Lifecycle** — upgrades, proration, cancellation at period end, failed
   payments, Brazil (BRL, Pix, boleto, NFS-e):
   [`references/lifecycle-and-brazil.md`](references/lifecycle-and-brazil.md).
7. **Test** — CLI forwarding, triggers, test cards, test clocks, and the checklist
   in [`templates/test-checklist.md`](templates/test-checklist.md):
   [`references/testing-and-go-live.md`](references/testing-and-go-live.md).
   Done when: every row of the checklist is run or marked "not applicable" with a
   reason.

### Auditing an existing integration

1. Locate: checkout creation, webhook route(s), anything that grants access or
   credits, anything that spends credits, the Stripe client setup, env var names.
   `rg -n "stripe|checkout\.sessions|constructEvent|webhook|billingPortal|credits?|balance"`.
2. Check each of the seven invariants against the code, plus the bug list below.
3. Write findings in the format below, highest severity first, into
   `docs/billing/audit-YYYY-MM-DD.md` (or where the person asks), using
   [`templates/audit-report.md`](templates/audit-report.md).
4. When asked to fix: one finding per commit, each with a test that fails before
   the fix (duplicate event, concurrent spend, tampered signature). No git repo:
   list changed files per finding in the report. Tests you could not run are
   marked `written, not run` in the report, with the command to run them.
5. **Past damage.** Bugs in invariants 1, 2, 4 and 7 have usually already cost
   money. Add a "Repair" section: the query that lists suspect grants (several
   grants per checkout session, grants without a paid session, sessions with
   amounts different from the catalog), and the adjustment entries to write
   **after** a person approves them. Never correct balances on your own.

Products with **credits only** (no subscriptions): invariants 5 and 6 are `N/A`
in the report, the handler keeps only the checkout, refund and dispute cases, and
the subscription rows of the test checklist are `N/A (no subscriptions)`.

Done when: each invariant has a verdict (holds / broken at `file:line` / N/A) and
every handler and every credit write has been read.

## Bugs to hunt (seen in real integrations)

| Bug | How it shows in code | Invariant |
|---|---|---|
| Body parsed before verification | `await req.json()` / `express.json()` / DRF `request.data` before `constructEvent` | 3 |
| Verifying a re-serialized body | `constructEvent(JSON.stringify(await req.json()), …)`: looks right in review, fails on every real event (different bytes) | 3 |
| Signature check skipped "in dev" | `if (process.env.NODE_ENV !== 'production')` around verification | 3 |
| No dedupe | handler grants credits on every delivery | 4 |
| Dedupe outside the transaction | event id saved after effects, or effects committed and dedupe insert fails | 4 |
| Fulfillment on redirect | credits granted in the `success_url` page from `?session_id=` without checking `payment_status` server-side | 2 |
| Delayed methods ignored | only `checkout.session.completed` handled; boleto/Pix pay later via `checkout.session.async_payment_succeeded` | 2 |
| Client-chosen amount | `unit_amount` or `price` taken from the request body | 1 |
| Read-then-write spend | `const b = await getBalance(); if (b >= n) setBalance(b - n)` | 7 |
| Status from event payload order | `customer.subscription.updated` overwrites a newer `deleted` | 5 |
| Stripe call on every request | `stripe.subscriptions.retrieve` inside middleware | 6 |
| Two Customers per user | `customers.create` on every checkout | 1 (mapping) |
| 200 on failure | `try { … } catch { return 200 }`, so Stripe never retries | 4 |
| Old API fields | `invoice.subscription` / `subscription.current_period_end` read on API ≥ 2025-03-31 | — |

## Findings format

```
### B-02 [P0] Credits can be spent twice under concurrency
- Where: src/server/credits.ts:41
- What happens: balance read, compared in JS, then written; two parallel requests both pass
- Invariant: 7 (atomic spend)
- Fix: conditional UPDATE … WHERE balance >= $n RETURNING balance (templates/credits.ts)
- Test: two concurrent spends of the last credit → exactly one succeeds
```

| Severity | Rule | Examples |
|---|---|---|
| **P0** | someone can end up with money or access they didn't pay for, or pay and not get it | client-chosen price; duplicate grants (event or redirect); unpaid boleto credited; refunded or disputed payments keep their credits; double spend; signature bypass |
| **P1** | state goes wrong only under failure, retries or ordering, without a direct gain | errors return 200 (no retry); subscription status overwritten by an older event |
| **P2** | robustness and operations | no reconcile job; no customer mapping; credits lost when a job fails; no alerts |
| **P3** | hygiene | unpinned API version; redirect URLs from request headers |

## Stack notes

Next.js App Router is the primary template. Raw-body handling and handler
placement for **NestJS**, **Django** and **Bun + Hono** are in
[`references/webhooks.md`](references/webhooks.md#raw-body-per-framework); the
SQL patterns in `entitlements-and-credits.md` include Prisma (full webhook dedupe,
grant and spend), Drizzle and Django ORM equivalents. An existing balance column
(for example `User.credits`) can stay as the balance, as long as every write goes
through the grant/spend functions with a ledger entry and the column gets a
`CHECK (credits >= 0)` in a migration.

## Hand-over

End with: what was built or found (by invariant), the test checklist status, the
env vars the person must set (names only), and the dashboard steps only a person
can do (webhook endpoint, portal configuration, live keys).
