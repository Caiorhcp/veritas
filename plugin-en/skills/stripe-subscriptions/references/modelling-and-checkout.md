# Catalog, Checkout and customers

Part of `veritas-en:stripe-subscriptions`. Checked against docs.stripe.com on 2026-11-30.

## Products and prices

| You sell | Stripe objects | Notes |
|---|---|---|
| Monthly / yearly plan | 1 Product per plan, 1 recurring Price per interval | Yearly is a separate Price on the same Product |
| Credit pack (e.g. 50 credits) | 1 Product "Credits", 1 one-time Price per pack | Put the credit count in your server config next to the price key, not in the client |
| Per-credit purchase with a chosen quantity | 1 one-time Price per credit | Checkout `line_items[].adjustable_quantity` lets the buyer pick within bounds you set |
| Monthly allowance included in a plan | nothing in Stripe | Granted by your code on `invoice.paid` (see entitlements file) |

**Reference prices from code by key, not by id literal.** Two options:

- `lookup_key` on each Price (`pro_monthly`, `credits_50`) and resolve with
  `stripe.prices.list({ lookup_keys: [...] })` (cache the result in memory).
  Same code in test and live; only the catalog differs.
- One env var per price (`STRIPE_PRICE_PRO_MONTHLY`). Simple, but every
  environment needs its own set and a missing var must fail at boot, not at
  checkout.

If plan rules live in code too (quotas, credits per pack, display prices), keep
one config object and a test that compares it with the Stripe catalog in test
mode, so the page never shows one price while Stripe charges another.

**Inline `price_data`** (amount computed by the server at session creation) is a
valid choice when prices depend on rules (for example, credits cheaper for
subscribers). It is still server-side, so invariant 1 holds; the cost is that the
Dashboard has no catalog Price to report on.

## Checkout or Elements

| | Checkout (hosted page or embedded) | Elements (Payment Element in your page) |
|---|---|---|
| Effort | Low: create a Session, redirect or mount | Higher: create the Subscription/PaymentIntent yourself, confirm on the client, handle `requires_action` |
| Payment methods | Toggle in Dashboard; delayed methods (boleto, Pix) supported | You wire each method's flow |
| Subscriptions | `mode: "subscription"` | Create Subscription with `payment_behavior: "default_incomplete"`, confirm the first invoice's payment |
| Look | Stripe-branded, configurable | Fully yours |
| Pick when | Default for SaaS plans and credit packs | The checkout must live inside a custom multi-step flow |

Default to Checkout. Pick Elements only with a stated reason, and the webhook
side stays the same either way.

## Customer ↔ user mapping

One user (or one organization, if billing is per org) = one Stripe Customer.

```sql
create table billing_customers (
  user_id uuid primary key references users(id),
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);
```

- Create the Customer at signup or lazily at first checkout, with
  `metadata: { user_id }`, and an **idempotency key** derived from the user id
  (`customer-create-<userId>`) so a double click can't create two.
- Pass `customer` (not only `customer_email`) to every Checkout Session for a
  logged-in user, so payments, invoices and the portal all point at the same
  Customer.
- Also set `client_reference_id: user.id` on the Session: it lets the webhook find
  the user even before the mapping row exists.
- For subscriptions, `subscription_data.metadata` is copied onto the created
  Subscription; session-level `metadata` stays on the Session. Put the user id in
  both when you need it on both objects.
- Webhooks resolve the user by `stripe_customer_id` first, `metadata.user_id`
  second. Never by e-mail: people change e-mails, and two accounts can share one.
- Metadata holds ids, not personal data.

## Creating a Checkout Session (shape)

Subscriptions:

```ts
await stripe.checkout.sessions.create({
  mode: "subscription",
  customer: customerId,
  client_reference_id: user.id,
  line_items: [{ price: priceId, quantity: 1 }],
  subscription_data: { metadata: { user_id: user.id } },
  success_url: `${origin}/billing?checkout=success`,
  cancel_url: `${origin}/pricing?checkout=cancelled`,
});
```

Credit pack:

```ts
await stripe.checkout.sessions.create({
  mode: "payment",
  customer: customerId,
  client_reference_id: user.id,
  line_items: [{ price: pack.priceId, quantity: 1 }],
  metadata: { kind: "credits", credits: String(pack.credits), user_id: user.id },
  success_url: `${origin}/billing?checkout=success`,
  cancel_url: `${origin}/pricing?checkout=cancelled`,
});
```

The `credits` in metadata was written by your server and comes back inside a
signed event, so the webhook can trust it. Never copy a value from the request
body into it.

Before creating a subscription Checkout, check the local subscriptions table: a
user with an active plan goes to the portal or an upgrade flow, not a second
subscription.

## Customer portal

Stripe-hosted page where customers update payment methods, view invoices, switch
plans and cancel (now or at period end), as you configure it.

- Configure it in the Dashboard (test and live separately) or via API.
- Open it with `stripe.billingPortal.sessions.create({ customer, return_url })`
  from a server action, then redirect. Sessions expire if unused, so create one
  per click.
- Plan switching in the portal has limits (for example, subscriptions with
  several products or usage-based prices can't be updated there). If you allow
  switching, the portal's product list must match your plan config.
- The portal can't be shown in an iframe.

Docs: https://docs.stripe.com/customer-management

## Security notes for this layer

- Secret key only on the server (`STRIPE_SECRET_KEY`, never a `NEXT_PUBLIC_`
  variable). The publishable key is the only one the browser sees.
- Prefer a **restricted key** (`rk_`) with only the permissions the app uses
  (Checkout Sessions, Customers, Subscriptions, Prices read, Billing Portal,
  Refunds if you issue them). https://docs.stripe.com/keys
- Rate-limit session creation per user; it's an unauthenticated-cost endpoint if
  left open.
- Use idempotency keys on create calls that a retry could duplicate
  (`Idempotency-Key`; Stripe may prune keys after 24 hours).
  https://docs.stripe.com/api/idempotent_requests
