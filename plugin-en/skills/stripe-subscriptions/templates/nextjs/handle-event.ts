// src/server/billing/handle-event.ts
// Effects of each Stripe event, run inside the webhook's transaction (`tx`).
// Every effect is keyed by its business object, so a second event for the same
// change is a no-op even though its event id is new (invariant 4).

import type Stripe from "stripe";
import type { PoolClient } from "pg";
import { stripe } from "@/server/stripe";
import { allowanceForPrice } from "@/server/billing/plans"; // price id → monthly credits (0 if none)

export async function handleStripeEvent(event: Stripe.Event, tx: PoolClient): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;
      await rememberCustomer(session, tx);
      if (session.mode === "payment") await fulfillCreditPurchase(session, tx);
      if (session.mode === "subscription" && session.subscription) {
        await syncSubscription(idOf(session.subscription), tx);
      }
      return;
    }
    case "checkout.session.async_payment_failed":
      return; // boleto/Pix not paid: nothing was granted; notify the user outside the transaction

    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription((event.data.object as Stripe.Subscription).id, tx);
      return;

    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      const subId = subscriptionIdOf(invoice);
      if (!subId) return;
      const { userId, priceId } = await syncSubscription(subId, tx);
      const credits = allowanceForPrice(priceId);
      if (credits > 0) await grant(tx, { userId, credits, reason: "allowance", source: `invoice:${invoice.id}` });
      return;
    }
    case "invoice.payment_failed":
    case "invoice.payment_action_required": {
      const subId = subscriptionIdOf(event.data.object as Stripe.Invoice);
      if (subId) await syncSubscription(subId, tx); // status becomes past_due/incomplete; notify after commit
      return;
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      if (!charge.payment_intent || charge.amount <= 0) return;
      const pi = idOf(charge.payment_intent);
      const granted = await grantedFor(pi, tx);
      if (!granted) return; // not a credit purchase
      const target = Math.floor((granted.credits * charge.amount_refunded) / charge.amount);
      await revoke(tx, { ...granted, pi, upTo: target, reason: "refund", source: `refund:${charge.id}:${charge.amount_refunded}` });
      return;
    }
    case "charge.dispute.created": {
      const dispute = event.data.object as Stripe.Dispute;
      if (!dispute.payment_intent) return;
      const pi = idOf(dispute.payment_intent);
      const granted = await grantedFor(pi, tx);
      if (granted) await revoke(tx, { ...granted, pi, upTo: granted.credits, reason: "dispute", source: `dispute:${dispute.id}` });
      return;
    }
    case "charge.dispute.closed": {
      const dispute = event.data.object as Stripe.Dispute;
      if (dispute.status !== "won") return;
      const r = await tx.query(
        "select user_id, -delta as taken from credit_ledger where source = $1", [`dispute:${dispute.id}`]);
      const row = r.rows[0];
      if (row && row.taken > 0) {
        await grant(tx, { userId: row.user_id, credits: row.taken, reason: "dispute_won", source: `dispute_won:${dispute.id}` });
      }
      return;
    }
    default:
      return; // unsubscribed or unhandled types: acknowledge
  }
}

// ---------- subscriptions ----------

export async function syncSubscription(subscriptionId: string, tx: PoolClient) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId); // current state, whatever order events came in
  const userId = await userIdForCustomer(idOf(sub.customer), tx) ?? sub.metadata?.user_id;
  if (!userId) throw new Error(`no user for subscription ${sub.id}`); // 500 → Stripe retries after the mapping exists
  const item = sub.items.data[0];
  await tx.query(
    `insert into subscriptions (id, user_id, status, price_id, current_period_end, cancel_at_period_end, updated_at)
     values ($1, $2, $3, $4, to_timestamp($5), $6, now())
     on conflict (id) do update set status = excluded.status, price_id = excluded.price_id,
       current_period_end = excluded.current_period_end,
       cancel_at_period_end = excluded.cancel_at_period_end, updated_at = now()`,
    // API >= 2025-03-31: billing period is on the item. Older pinned versions: sub.current_period_end.
    [sub.id, userId, sub.status, item.price.id, item.current_period_end, sub.cancel_at_period_end],
  );
  return { userId, priceId: item.price.id };
}

async function userIdForCustomer(customerId: string, tx: PoolClient): Promise<string | null> {
  const r = await tx.query("select user_id from billing_customers where stripe_customer_id = $1", [customerId]);
  return r.rows[0]?.user_id ?? null;
}

async function rememberCustomer(session: Stripe.Checkout.Session, tx: PoolClient) {
  if (!session.customer || !session.client_reference_id) return;
  await tx.query(
    "insert into billing_customers (user_id, stripe_customer_id) values ($1, $2) on conflict do nothing",
    [session.client_reference_id, idOf(session.customer)],
  );
}

// API >= 2025-03-31: invoice.parent.subscription_details.subscription; older versions: invoice.subscription.
function subscriptionIdOf(invoice: Stripe.Invoice): string | null {
  const anyInvoice = invoice as any;
  const ref = anyInvoice.parent?.type === "subscription_details"
    ? anyInvoice.parent.subscription_details?.subscription
    : anyInvoice.subscription;
  return ref ? idOf(ref) : null;
}

// ---------- credits ----------

async function fulfillCreditPurchase(session: Stripe.Checkout.Session, tx: PoolClient) {
  if (session.metadata?.kind !== "credits") return;
  if (session.payment_status !== "paid") return; // boleto/Pix: wait for async_payment_succeeded
  const credits = Number(session.metadata.credits);       // written by our server at session creation
  const userId = session.metadata.user_id ?? session.client_reference_id;
  if (!Number.isInteger(credits) || credits <= 0 || !userId) throw new Error(`bad credit session ${session.id}`);
  await grant(tx, {
    userId, credits, reason: "purchase", source: `checkout:${session.id}`,
    pi: session.payment_intent ? idOf(session.payment_intent) : null,
  });
}

async function grant(tx: PoolClient, g: { userId: string; credits: number; reason: string; source: string; pi?: string | null }) {
  const ins = await tx.query(
    `insert into credit_ledger (user_id, delta, reason, source, stripe_payment_intent)
     values ($1, $2, $3, $4, $5) on conflict (source) do nothing`,
    [g.userId, g.credits, g.reason, g.source, g.pi ?? null],
  );
  if (ins.rowCount === 0) return; // already granted by an earlier event
  await tx.query(
    `insert into credit_balances (user_id, balance) values ($1, $2)
     on conflict (user_id) do update set balance = credit_balances.balance + excluded.balance`,
    [g.userId, g.credits],
  );
}

async function grantedFor(pi: string, tx: PoolClient) {
  const r = await tx.query(
    "select user_id, delta from credit_ledger where stripe_payment_intent = $1 and reason = 'purchase'", [pi]);
  return r.rows[0] ? { userId: r.rows[0].user_id as string, credits: r.rows[0].delta as number } : null;
}

// Takes back up to `upTo` credits from this payment, minus what earlier refunds/disputes already took.
// Credits already spent can't be taken (balance >= 0); the gap is recorded as `shortfall` for review.
async function revoke(tx: PoolClient, r: { userId: string; pi: string; upTo: number; reason: "refund" | "dispute"; source: string }) {
  const done = await tx.query(
    `select coalesce(sum(-delta + shortfall), 0)::int as taken from credit_ledger
     where stripe_payment_intent = $1 and reason in ('refund','dispute')`, [r.pi]);
  const want = r.upTo - done.rows[0].taken;
  if (want <= 0) return;
  const bal = await tx.query("select balance from credit_balances where user_id = $1 for update", [r.userId]);
  const available = bal.rows[0]?.balance ?? 0;
  const take = Math.min(available, want);
  const ins = await tx.query(
    `insert into credit_ledger (user_id, delta, shortfall, reason, source, stripe_payment_intent)
     values ($1, $2, $3, $4, $5, $6) on conflict (source) do nothing`,
    [r.userId, -take, want - take, r.reason, r.source, r.pi],
  );
  if (ins.rowCount === 1 && take > 0) {
    await tx.query("update credit_balances set balance = balance - $2 where user_id = $1", [r.userId, take]);
  }
}

const idOf = (ref: string | { id: string }) => (typeof ref === "string" ? ref : ref.id);
