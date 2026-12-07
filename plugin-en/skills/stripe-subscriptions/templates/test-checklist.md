# Billing test checklist

Mark each: ✅ passed · ❌ failed (finding id) · N/A (reason). Sandbox only.

## Automated (CI)

- [ ] Valid signature → 200; tampered body → 400; missing header → 400.
- [ ] Same event delivered twice → effects once.
- [ ] Two different events for the same checkout session (`completed` +
      `async_payment_succeeded`) → credits once.
- [ ] `checkout.session.completed` with `payment_status=unpaid` → no credits.
- [ ] `customer.subscription.updated` processed after `.deleted` → final local
      status is the one Stripe has now.
- [ ] `invoice.paid` twice → allowance once.
- [ ] Two concurrent spends of the last credit → one succeeds, balance 0.
- [ ] Spend retried with the same request id → charged once.
- [ ] Partial refund, then full refund → total revoked = credits granted.
- [ ] Refund after credits were spent → balance 0, shortfall recorded.
- [ ] Dispute opened → credits taken; dispute won → restored.
- [ ] Handler error → 500 and the event id is **not** stored.
- [ ] Price/credits cannot be changed from the request body (send a tampered
      payload to the checkout action).

## Manual, sandbox (Stripe CLI forwarding)

- [ ] Subscribe with `4242…` → access granted after the webhook, not before.
- [ ] Buy a credit pack → balance increases once; reload the success page → no change.
- [ ] Boleto or Pix (if enabled) → nothing until `async_payment_succeeded`.
- [ ] Upgrade → proration as configured; access to the new plan after sync.
- [ ] Cancel at period end in the portal → access until period end, then removed
      (test clock).
- [ ] Renewal with `4000 0000 0000 0341` (test clock) → `past_due`, e-mail sent,
      access per grace rule.
- [ ] 3DS renewal with `4000 0027 6000 3184` → action-required flow.
- [ ] Delete the app account → subscription canceled in Stripe.
- [ ] Reconcile job finds and fixes a manually broken local row.
