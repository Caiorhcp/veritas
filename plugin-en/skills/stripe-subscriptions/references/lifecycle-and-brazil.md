# Subscription lifecycle and Brazil specifics

Part of `veritas-en:stripe-subscriptions`. Checked against docs.stripe.com on 2026-11-30.

## Upgrades, downgrades and proration

Change the price on the existing subscription item; never create a second
subscription for the same user.

```ts
const sub = await stripe.subscriptions.retrieve(subscriptionId);
await stripe.subscriptions.update(subscriptionId, {
  items: [{ id: sub.items.data[0].id, price: newPriceId }],
  proration_behavior: "create_prorations", // default; or "always_invoice" / "none"
});
```

| `proration_behavior` | Effect | Typical use |
|---|---|---|
| `create_prorations` (default) | credit/debit lines added to the **next** invoice | downgrades, mid-cycle changes billed later |
| `always_invoice` | prorations invoiced and charged **now** | upgrades you want paid before unlocking |
| `none` | no proration | change takes effect, price differs from next cycle only |

Preview the amount before confirming with the invoice preview API (the old
"upcoming invoice" methods were replaced in API 2025-03-31). Unlock the higher plan
from the webhook-synced status, not from the API response alone, so a failed
proration payment doesn't grant access.
Docs: https://docs.stripe.com/billing/subscriptions/prorations

Downgrades at period end (common policy): use a subscription schedule or store the
pending change and apply it on `invoice.upcoming`/period end; keep it simple
unless the business asks for it.

## Cancellation

- **At period end** (usual for SaaS): `stripe.subscriptions.update(id, {
  cancel_at_period_end: true })`. Undo with `false` before the period ends. Access
  continues until `current_period_end` on the item; `customer.subscription.deleted`
  arrives when it actually ends.
- **Specific date**: `cancel_at: <unix timestamp>`.
- **Immediately**: `stripe.subscriptions.cancel(id)` (refunds are separate; decide
  policy).
- **Account deletion** in your app cancels active subscriptions immediately, so the
  person isn't charged for an account that no longer exists.
Docs: https://docs.stripe.com/billing/subscriptions/cancel

## Failed payments and dunning

- A failed renewal sets the subscription to `past_due` and Stripe retries.
  New accounts default to Smart Retries (Stripe documents up to 8 attempts within
  2 weeks by default; check your account's setting); the final outcome (`canceled`, `unpaid`, stays
  `past_due`, or `paused`) follows your Billing settings.
  https://docs.stripe.com/billing/revenue-recovery/smart-retries
- Turn on the customer e-mails for failed payments and expiring cards in the
  Dashboard, or send your own on `invoice.payment_failed`, linking to the portal.
- `invoice.payment_action_required`: the bank wants 3DS; send the hosted invoice
  URL.
- Your grace period for `past_due` access is a product decision; write it in config.

## Refunds

Issue refunds from the Dashboard or `stripe.refunds.create({ payment_intent })`.
Credits are handled by the `charge.refunded` webhook (see
`entitlements-and-credits.md`), so the Dashboard and the API take the same path.

## Brazil

| Topic | What the docs say (2026-11-30) | What it means for the code |
|---|---|---|
| Currency | Prices in BRL | Amounts in centavos (`unit_amount: 4990` = R$ 49,90) |
| Cards | Standard card flows | Default for subscriptions |
| **Pix**, one-off | Supported in Checkout (hosted, embedded, Payment Links); BRL only, customers in Brazil; min R$ 0,50; default max around US$ 3,000 equivalent; some business categories prohibited | Payment is confirmed later: handle `checkout.session.async_payment_succeeded` |
| **Pix**, recurring | **Pix Automático**: customer approves a mandate in their bank app; each charge has a pre-debit notice (3 days) and can stay `processing` for days | Don't unlock the next period until `invoice.paid`; expect longer `processing` |
| **Boleto** | Stripe account must be in Brazil; BRL; R$ 5,00 to R$ 49.999,99; confirmation up to 1 business day; voucher expires in 3 days by default (configurable); works with Checkout, Invoicing and Billing; **no refunds and no off-session payments** | Async fulfillment; refunds outside Stripe (admin `adjustment` entry); renewals by boleto mean an invoice the customer must pay each period |
| Stripe Tax | Brazil is **not** a supported country | Taxes and fiscal documents handled outside Stripe |
| **NFS-e** (service invoice) | Not a Stripe feature; a Stripe invoice/receipt is not a Brazilian fiscal document | Issue NFS-e through the municipality's system or an NFS-e provider, triggered from `invoice.paid` / fulfilled payments, keyed by invoice id so it's issued once; ask the accountant which events and data are required |

Sources: https://docs.stripe.com/payments/pix ·
https://docs.stripe.com/payments/pix/pix-automatico ·
https://docs.stripe.com/payments/boleto ·
https://docs.stripe.com/tax/supported-countries

Method availability depends on the account country and Dashboard settings; check
the payment methods page in the Dashboard before promising Pix or boleto to users.
