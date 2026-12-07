# Entitlements and credits

Part of `veritas-en:stripe-subscriptions`. Invariants 6 and 7.

## Entitlements: Stripe is the source, your table is the cache

Stripe owns the truth about subscriptions; your app reads a local copy that
webhooks keep fresh. Rules:

```ts
// what the app asks on every request: local, fast, no network
export async function planFor(userId: string): Promise<Plan | null> {
  const row = await db.query(
    `select price_id, status, current_period_end from subscriptions
     where user_id = $1 and status in ('active','trialing','past_due')
     order by current_period_end desc limit 1`, [userId]);
  const s = row.rows[0];
  if (!s) return null;
  if (s.status === "past_due" && !withinGrace(s.current_period_end)) return null; // grace is a business decision
  return planByPriceId(s.price_id);   // map price → plan in your config
}
```

| Status (Stripe) | Default access | Notes |
|---|---|---|
| `trialing`, `active` | yes | |
| `past_due` | yes during a grace period you choose, then no | Stripe is retrying the payment |
| `incomplete` | no | first payment not done (e.g. 3DS pending) |
| `incomplete_expired`, `canceled`, `unpaid`, `paused` | no | |

- `cancel_at_period_end = true` keeps access until the period ends; show "ends on
  <date>" in the UI.
- **Reconcile job** (daily): list the subscriptions Stripe has and compare with
  your table; fix drift and alert. It catches missed or misconfigured webhooks.
- Stripe's Entitlements feature (features attached to products, with an
  `entitlements.active_entitlement_summary.updated` event) is an alternative when
  you want feature flags managed in the Dashboard. The local-cache rule still
  applies.

## Credits: ledger + balance

```sql
create table credit_balances (
  user_id uuid primary key,
  balance integer not null default 0 check (balance >= 0)
);

create table credit_ledger (
  id bigserial primary key,
  user_id uuid not null,
  delta integer not null,
  shortfall integer not null default 0 check (shortfall >= 0), -- what a refund/dispute couldn't take back
  reason text not null check (reason in ('purchase','allowance','spend','release','refund','dispute','dispute_won','adjustment')),
  source text not null unique,          -- idempotency: 'checkout:cs_…', 'invoice:in_…', 'spend:<request id>', 'refund:ch_…:<amount>'
  stripe_payment_intent text,           -- links purchases to later refunds/disputes
  created_at timestamptz not null default now(),
  check (delta <> 0 or shortfall > 0)
);
create index on credit_ledger (user_id, created_at desc);
create index on credit_ledger (stripe_payment_intent);
```

- The **ledger** explains every change; the **balance** is what spending checks.
  Both change in the same transaction.
- `source unique` turns retries into no-ops: the same checkout session can't grant
  twice, the same request id can't spend twice.
- The `CHECK` is the last line of defence; the conditional update below is the
  first.

### Grant (purchase or monthly allowance)

```sql
BEGIN;
INSERT INTO credit_ledger (user_id, delta, reason, source, stripe_payment_intent)
VALUES ($1, $2, 'purchase', 'checkout:' || $3, $4)
ON CONFLICT (source) DO NOTHING;
-- only if 1 row was inserted:
INSERT INTO credit_balances (user_id, balance) VALUES ($1, $2)
ON CONFLICT (user_id) DO UPDATE SET balance = credit_balances.balance + EXCLUDED.balance;
COMMIT;
```

Monthly allowance on `invoice.paid`: same shape with `source = 'invoice:' ||
invoice.id`. Whether unused allowance expires or rolls over is a product rule;
expiring means an `adjustment` entry at period end, also keyed by invoice id.

### Spend (atomic)

```sql
BEGIN;
INSERT INTO credit_ledger (user_id, delta, reason, source)
VALUES ($1, -$2, 'spend', 'spend:' || $3)       -- $3 = request/job id from the caller
ON CONFLICT (source) DO NOTHING;
-- 0 rows → duplicate request → ROLLBACK, treat as already charged
UPDATE credit_balances SET balance = balance - $2
WHERE user_id = $1 AND balance >= $2
RETURNING balance;
-- 0 rows → insufficient credits → ROLLBACK, return 402/409 to the caller
COMMIT;
```

Why this is safe: in PostgreSQL the `UPDATE … WHERE balance >= $2` takes the row
lock; a concurrent spend waits, then re-checks the condition against the new
balance. Two requests racing for the last credit: one gets a row back, the other
gets zero rows.

The broken version to replace on sight:

```ts
const { balance } = await getBalance(userId);   // both requests read 1
if (balance >= 1) await setBalance(userId, balance - 1); // both write 0, both proceed
```

Same atomic spend in other data layers:

```ts
// Prisma: single statement, returns how many rows matched
const { count } = await prisma.creditBalance.updateMany({
  where: { userId, balance: { gte: n } },
  data: { balance: { decrement: n } },
});
if (count === 0) throw new InsufficientCredits();
```

```ts
// Drizzle
const rows = await tx.update(creditBalances)
  .set({ balance: sql`${creditBalances.balance} - ${n}` })
  .where(and(eq(creditBalances.userId, userId), gte(creditBalances.balance, n)))
  .returning({ balance: creditBalances.balance });
if (rows.length === 0) throw new InsufficientCredits();
```

```python
# Django ORM
updated = CreditBalance.objects.filter(user_id=user_id, balance__gte=n).update(balance=F("balance") - n)
if updated == 0:
    raise InsufficientCredits()
```

Wrap each in the same transaction as the ledger insert (`prisma.$transaction`,
`db.transaction`, `transaction.atomic()`).

### Prisma, end to end

`ON CONFLICT DO NOTHING` becomes `createMany({ skipDuplicates: true })` (PostgreSQL),
and throwing inside an interactive `$transaction` rolls it back.

```ts
// webhook: dedupe + effects in one transaction
await prisma.$transaction(async (tx) => {
  const { count } = await tx.stripeEvent.createMany({ data: [{ id: event.id, type: event.type }], skipDuplicates: true });
  if (count === 0) return;                    // already processed
  await handleEvent(event, tx);               // throws → rollback → route returns 500
});

// grant once per source
async function grant(tx: Prisma.TransactionClient, userId: string, credits: number, source: string, pi?: string) {
  const { count } = await tx.creditLedger.createMany({
    data: [{ userId, delta: credits, reason: "purchase", source, stripePaymentIntent: pi }], skipDuplicates: true });
  if (count === 1) await tx.user.update({ where: { id: userId }, data: { credits: { increment: credits } } });
}

// spend: idempotent and atomic
class InsufficientCredits extends Error {}
async function spend(userId: string, n: number, requestId: string) {
  return prisma.$transaction(async (tx) => {
    const { count: fresh } = await tx.creditLedger.createMany({
      data: [{ userId, delta: -n, reason: "spend", source: `spend:${requestId}` }], skipDuplicates: true });
    if (fresh === 0) return { duplicate: true };
    const { count } = await tx.user.updateMany({ where: { id: userId, credits: { gte: n } }, data: { credits: { decrement: n } } });
    if (count === 0) throw new InsufficientCredits(); // rolls back the ledger row
    return { duplicate: false };
  });
}
```

- Prisma's schema can't declare `CHECK`; add it in a migration created with
  `prisma migrate dev --create-only`:
  `ALTER TABLE "User" ADD CONSTRAINT "credits_non_negative" CHECK ("credits" >= 0);`
- Row lock for the refund path (inside the transaction):

  ```ts
  await tx.$queryRaw`select credits from "User" where id = ${userId} for update`;
  ```
- Tests: the PGlite tests in `templates/tests/` target `pg`; for Prisma, run the same
  scenarios against a disposable PostgreSQL (or Prisma's driver adapter for PGlite,
  if your Prisma version supports it).

### Long jobs: reserve, then settle

For work that takes minutes (generation, exports), spend at the start with
`source = 'spend:<job id>'`; if the job fails for reasons that aren't the user's,
write a `release` entry (`source = 'release:<job id>'`, positive delta) and add the
credits back in the same transaction. Never wait until the end to charge: the
user could start ten jobs on one credit.

## Refunds and disputes

| Event | Effect on credits (default, confirm with the business) |
|---|---|
| `charge.refunded` (full) | revoke the credits granted by that payment that are still unspent |
| `charge.refunded` (partial) | revoke `floor(credits_granted × amount_refunded / amount)` minus what earlier refunds of this charge already revoked |
| `charge.dispute.created` | revoke or freeze the credits from that payment; optionally restrict the account |
| `charge.dispute.closed`, won | restore what the dispute revoked (`dispute_won` entry) |
| Subscription refund | access follows the subscription status after the refund; credits from that invoice's allowance follow the same table |

Find the grant by `stripe_payment_intent` (the charge carries its
`payment_intent`). Key the revocation by the refund or dispute id so repeated
events don't revoke twice.

Credits already spent can't go below zero with the `CHECK`. Pick one policy and
write it down. The template (`templates/nextjs/handle-event.ts`, `revoke`) clamps:
it takes what is left and writes the rest as `shortfall` on the ledger row, so a
report can list accounts that were refunded after spending
(`select user_id, sum(shortfall) from credit_ledger group by 1 having sum(shortfall) > 0`).

Alternatives: allow a negative balance (drop the CHECK, block spending while
negative) or flag the account for manual review. Boleto payments can't be refunded
through Stripe (see `lifecycle-and-brazil.md`), so their refunds happen outside
Stripe and need an `adjustment` entry written by an admin action.

## Tests to write

- Two concurrent spends of the last credit: exactly one succeeds, balance 0.
- Same spend request id twice: charged once.
- Same `checkout.session.completed` delivered twice (and the
  `async_payment_succeeded` for the same session): credits granted once.
- Partial refund then full refund of the same charge: total revoked equals credits
  granted, never more.
- Balance never negative (insert a spend larger than the balance directly and
  expect the CHECK to fail).
