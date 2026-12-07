# Stripe subscriptions and credits

An agent skill for building or auditing Stripe billing that sells subscriptions
and/or one-off credits, distilled from a working integration and checked against
docs.stripe.com (2026-11-30).

## What you get

- Seven invariants that keep money and access consistent, used both to build and
  to audit: server-side prices, webhook fulfillment, raw-body signature checks,
  two-level idempotency, order-independent sync, local entitlements, atomic
  credit ledger.
- Webhook guide: events to handle for subscriptions and one-off payments, snapshot
  vs thin events, raw body for Next.js, NestJS, Django, Bun + Hono and Express.
- Templates (TypeScript, PostgreSQL): webhook route, event handler (credits,
  subscriptions, allowance, refunds, disputes), Checkout and portal server
  actions, credits module, schema, and tests that run on in-process PostgreSQL
  (PGlite) plus a real-Postgres concurrency test. The templates type-check against
  `stripe@23` and the PGlite tests pass.
- Lifecycle: upgrades and proration, cancel at period end, dunning, refunds.
- Brazil: BRL, Pix (one-off and Pix Automático), boleto limits, Stripe Tax not
  available, NFS-e outside Stripe.
- Test mode workflow (Stripe CLI, test cards, test clocks), go-live checklist and
  an audit report template.

## Install

Copy the `veritas-en:stripe-subscriptions` folder into your agent's skills folder (for
Claude Code: `~/.claude/skills/` or `.claude/skills/` in the project).

## Example prompts

- "Audit our Stripe integration and write the findings to docs/billing."
- "Add credit packs to our Next.js app with Stripe Checkout."
- "Our webhook says 'No signatures found matching the expected signature'. Fix it."
- "Users sometimes get credits twice. Find out why."
- "Let customers upgrade from monthly to yearly and cancel at period end."

## What it does not do

- Touch live keys, live webhooks or live prices: it works in test mode and leaves
  a go-live checklist for a person.
- Decide prices, refund policy or tax treatment.
- Issue Brazilian fiscal invoices (NFS-e); it shows where to hook them in.

MIT License © 2026 Caio Gonçalves.
