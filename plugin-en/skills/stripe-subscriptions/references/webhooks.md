# Webhooks

Part of `veritas-en:stripe-subscriptions`. Checked against https://docs.stripe.com/webhooks,
https://docs.stripe.com/events/how-events-work and
https://docs.stripe.com/billing/subscriptions/webhooks on 2026-11-30.

## Facts that shape the design

- Stripe signs each delivery in the `Stripe-Signature` header (HMAC-SHA256 over
  `timestamp.rawBody`). Verification needs the **unmodified** body; any parse and
  re-serialize breaks it. Official SDKs verify for you
  (`stripe.webhooks.constructEvent` in Node, `stripe.Webhook.construct_event` in
  Python) with a default 5-minute timestamp tolerance; never set tolerance to 0.
- Each endpoint and each mode (test/live) has its own `whsec_` secret; the Stripe
  CLI listener prints yet another one.
- Delivery is **at least once** and **not ordered**. Live mode retries with
  backoff for up to three days; sandboxes retry a few times over hours. Return
  `2xx` only when the event is safely handled; any `4xx/5xx` or timeout schedules
  a retry. Redirects (`3xx`) count as failures.
- Stripe can emit two distinct events for one change; dedupe by business object as
  well as by `event.id`.
- Return quickly. Heavy work (e-mails, PDFs, third-party calls) goes to a queue or
  runs after the response, keyed by the event id.
- Frameworks with CSRF protection (Django, Rails) must exempt only the webhook
  route.

## Snapshot vs thin events

| | Snapshot | Thin |
|---|---|---|
| Payload | full object as it was when the event fired (`data.object`, `previous_attributes`) | type, id, `related_object` only; you fetch the current object |
| Versioning | shaped by your account/endpoint API version | unversioned |
| Stripe's recommendation | when a tool needs the full payload or you need `previous_attributes` | new integrations |
| Classic Billing events | `customer.subscription.updated`, `invoice.paid`, … | available as `v1.customer.subscription.updated`, `v1.invoice.paid`, … |

One endpoint receives one format. The templates in this skill use **snapshot**
events with `constructEvent`, and still re-fetch subscriptions before writing
state (invariant 5), so moving to thin events later changes only the parsing
step. For thin events, use your SDK's event-notification parser and
`fetchRelatedObject()`; check the method names in the README of the SDK version
you install.

## Events to subscribe to

| Event | Why | Handler does |
|---|---|---|
| `checkout.session.completed` | Checkout finished | `mode=payment` and `payment_status=paid` → fulfill credits; `mode=subscription` → sync the subscription |
| `checkout.session.async_payment_succeeded` | delayed methods (boleto, Pix) paid later | fulfill credits |
| `checkout.session.async_payment_failed` | delayed payment expired/failed | notify; nothing to revoke |
| `customer.subscription.created` / `.updated` / `.deleted` | status, plan, cancel flags changed | re-fetch subscription, upsert local state |
| `invoice.paid` | a period was paid (first or renewal) | sync subscription; grant period allowance keyed by invoice id |
| `invoice.payment_failed` | renewal failed | mark `past_due` (via sync), notify, link to portal |
| `invoice.payment_action_required` | customer must authenticate (3DS) | e-mail the hosted invoice link |
| `customer.subscription.trial_will_end` | trial ends in 3 days | notify |
| `charge.refunded` | full or partial refund | revoke unspent credits proportionally |
| `charge.dispute.created` / `charge.dispute.closed` | chargeback opened / decided | freeze or revoke credits; restore if won |

Subscribe only to what you handle; unknown types still get a `200`.

## Idempotency that holds under concurrency

Insert the event id **first, inside the same transaction as the effects**:

```sql
create table stripe_events (
  id text primary key,                 -- evt_...
  type text not null,
  received_at timestamptz not null default now()
);
```

```
BEGIN
  INSERT INTO stripe_events (id, type) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING
  -- 0 rows inserted → already processed → ROLLBACK, return 200
  ... effects (each keyed by its business id, ON CONFLICT DO NOTHING) ...
COMMIT → return 200
on error: ROLLBACK → return 500 (Stripe retries; the event id is not stored)
```

Two parallel deliveries of the same event: the second `INSERT` waits on the
primary key until the first commits, then hits the conflict and does nothing.
Storing the id *after* the effects, or in a separate transaction, reopens the
double-grant window.

When work is pushed to a queue, the same rule applies to the job: the job's
effects and its "done" marker commit together.

## Ordering: sync, don't replay

Treat subscription events as "this subscription changed" and write the state you
fetch now:

```ts
async function syncSubscription(subscriptionId: string, tx: Tx) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const item = sub.items.data[0];
  await tx.query(
    `insert into subscriptions (id, user_id, status, price_id, current_period_end, cancel_at_period_end, updated_at)
     values ($1, $2, $3, $4, to_timestamp($5), $6, now())
     on conflict (id) do update set status = excluded.status, price_id = excluded.price_id,
       current_period_end = excluded.current_period_end, cancel_at_period_end = excluded.cancel_at_period_end,
       updated_at = now()`,
    [sub.id, await userIdForCustomer(String(sub.customer), tx), sub.status, item.price.id,
     item.current_period_end, sub.cancel_at_period_end],
  );
}
```

API version note (2025-03-31.basil and later): billing periods live on
subscription **items** (`items.data[].current_period_end`), and an invoice's
subscription is at `invoice.parent.subscription_details.subscription` (after
checking `parent.type === "subscription_details"`), not `invoice.subscription`.
Read the pinned version (`new Stripe(key, { apiVersion })` or the account default)
before writing field access.
https://docs.stripe.com/changelog/basil/2025-03-31/deprecate-subscription-current-period-start-and-end ·
https://docs.stripe.com/changelog/basil/2025-03-31/adds-new-parent-field-to-invoicing-objects

## Raw body per framework

### Next.js App Router (Route Handler)

```ts
export const runtime = "nodejs";
export async function POST(req: Request) {
  const payload = await req.text();                       // raw, before anything else
  const sig = req.headers.get("stripe-signature") ?? "";
  const event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  // ...
}
```

On the Edge runtime, use `await stripe.webhooks.constructEventAsync(...)` (async
crypto). Full template: `templates/nextjs/webhook-route.ts`. The route must not
sit behind auth middleware, deployment protection or a redirect (trailing slash,
`www`): Stripe treats `3xx` as failure.

### NestJS

```ts
// main.ts
const app = await NestFactory.create(AppModule, { rawBody: true });

// stripe-webhook.controller.ts
@Post("stripe/webhook")
@HttpCode(200)
async handle(@Req() req: RawBodyRequest<Request>, @Headers("stripe-signature") sig: string) {
  let event: Stripe.Event;
  try {
    event = this.stripe.webhooks.constructEvent(req.rawBody!, sig, this.config.getOrThrow("STRIPE_WEBHOOK_SECRET"));
  } catch {
    throw new BadRequestException("invalid signature");
  }
  await this.billing.process(event);          // dedupe + effects in one transaction; throws → 500
  return { received: true };
}
```

Exclude the route from global guards that require a user, and from any
interceptor that logs bodies.

### Django

```python
import stripe
from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

@csrf_exempt
@require_POST
def stripe_webhook(request):
    try:
        event = stripe.Webhook.construct_event(
            request.body, request.headers.get("Stripe-Signature", ""), settings.STRIPE_WEBHOOK_SECRET
        )
    except (ValueError, stripe.error.SignatureVerificationError):
        return HttpResponse(status=400)
    try:
        billing.process(event)   # transaction.atomic(): dedupe insert + effects
    except Exception:
        return HttpResponse(status=500)
    return HttpResponse(status=200)
```

Use a plain Django view: in DRF, reading `request.data` first makes
`request.body` unavailable. Exception class paths vary between `stripe-python`
versions; match the installed version.

### Bun + Hono

```ts
app.post("/stripe/webhook", async (c) => {
  const payload = await c.req.text();
  const sig = c.req.header("stripe-signature") ?? "";
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return c.json({ error: "invalid signature" }, 400);
  }
  await processEvent(event);   // throws → Hono returns 500 → Stripe retries
  return c.json({ received: true });
});
```

On runtimes with only Web Crypto (Cloudflare Workers), pass
`Stripe.createSubtleCryptoProvider()` as the crypto provider argument. Register the
route before any middleware that consumes the body (validators, body loggers).

### Express (for reference)

`app.post("/stripe/webhook", express.raw({ type: "application/json" }), handler)`,
registered before `app.use(express.json())`.

## Local testing

```bash
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted,invoice.paid,invoice.payment_failed,charge.refunded \
  --forward-to localhost:3000/api/stripe/webhook
```

Recent CLI versions require choosing events (`--events`, `--all-snapshot` or
`--all-thin`) when using `--forward-to`. The listener prints a `whsec_` secret for
this session: it goes in `.env.local`, not the dashboard endpoint's secret.
More in `testing-and-go-live.md`.
