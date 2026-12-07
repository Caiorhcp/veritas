# Testing and going live

Part of `veritas-en:stripe-subscriptions`. Checked against docs.stripe.com on 2026-11-30.

## Three layers of tests

1. **Unit/integration, no network** — feed recorded or hand-built event objects to
   the handler with a test database: duplicates, wrong order, concurrent spends,
   partial refunds. These catch most money bugs and run in CI.
2. **Signature path** — build a signed payload in the test with the SDK's helper
   (Node: `stripe.webhooks.generateTestHeaderString({ payload, secret })`) and
   assert: valid → 200; tampered body → 400; missing header → 400.
3. **End to end in a sandbox** — Stripe CLI forwarding, real Checkout with test
   cards, test clocks for renewals.

## Stripe CLI

```bash
stripe login
stripe listen --events <comma-separated list> --forward-to localhost:3000/api/stripe/webhook
stripe trigger checkout.session.completed
stripe trigger invoice.payment_failed
stripe events resend evt_123 --webhook-endpoint=we_123   # replay a delivery
```

- `--forward-to` needs an event selection (`--events`, `--all-snapshot` or
  `--all-thin`) in recent CLI versions. https://docs.stripe.com/cli/listen
- The `whsec_` printed by `stripe listen` is for local use only.
- `stripe trigger` creates fixture objects that won't match your users; use it to
  test parsing and dedupe. For user-linked flows, go through your own Checkout
  with test cards.

## Test cards (sandbox)

| Card | Behaviour | Use for |
|---|---|---|
| `4242 4242 4242 4242` | succeeds | happy path |
| `4000 0000 0000 0341` | attaches to the customer, later charges fail | failed renewals / dunning |
| `4000 0000 0000 9995` | declined, insufficient funds | decline UX |
| `4000 0027 6000 3184` | requires authentication (3DS) | `invoice.payment_action_required` on subscriptions |

Any future expiry date, any CVC. Full list: https://docs.stripe.com/testing and
https://docs.stripe.com/billing/testing

## Test clocks (renewals without waiting a month)

A test clock freezes time for the customers attached to it; you advance it and
Stripe runs renewals, trials and retries as if time passed. Sandbox only.

- Create a clock, create the Customer **with** `test_clock`, subscribe them, then
  advance (Dashboard or API). Time only moves forward.
- Limits documented by Stripe: up to 3 customers per clock, 3 subscriptions per
  customer; each advance can move at most two billing intervals; clocks are
  deleted after 30 days.
- Your webhook receives the renewal events as usual: check `invoice.paid` grants
  the allowance once, `0341` card leads to `past_due`, and cancel-at-period-end
  ends access on the right date.
Docs: https://docs.stripe.com/billing/testing/test-clocks

## Going live

A person does these; the agent prepares the list with the project's values.

- [ ] Live products and prices created (or copied) with the same `lookup_key`s, or
      live env vars set for each price.
- [ ] Live restricted key (`rk_live_`) with only the needed permissions, stored in
      the host's secret manager; test keys removed from production env.
- [ ] Live webhook endpoint created for the production URL with exactly the events
      the code handles; its `whsec_` in production env. Endpoint reachable without
      auth, redirects or deployment protection.
- [ ] Customer portal configured in live mode (it's separate from test).
- [ ] Payment methods enabled in live (cards; Pix/boleto if offered).
- [ ] Billing settings: Smart Retries, failed-payment and card-expiring e-mails,
      what happens after the last retry.
- [ ] Statement descriptor and public business details set.
- [ ] First real purchase with a real card, refunded afterwards; check the ledger
      and the refund path end to end.
- [ ] Monitoring: alert on webhook failures (Dashboard event deliveries) and on the
      reconcile job's drift count.
- [ ] Brazil: NFS-e flow agreed with the accountant (outside Stripe).

## Security review (before launch)

- [ ] Signature verified on raw body; 400 on failure; no bypass flag.
- [ ] Secret and webhook keys only in server env; no `NEXT_PUBLIC_` Stripe secret.
- [ ] Prices and credit amounts decided on the server.
- [ ] Webhook logs carry event id and type, not the payload (it contains names,
      e-mails, addresses).
- [ ] Checkout/portal session creation requires login and is rate-limited.
- [ ] Only the webhook route is exempt from CSRF.
