// src/server/billing/handle-event.ts
// Efeitos de cada evento do Stripe, rodando dentro da transação do webhook (`tx`).
// Cada efeito é chaveado pelo objeto de negócio, então um segundo evento para a mesma
// mudança não faz nada, mesmo com id de evento novo (invariante 4).

import type Stripe from "stripe";
import type { PoolClient } from "pg";
import { stripe } from "@/server/stripe";
import { allowanceForPrice } from "@/server/billing/plans"; // price id → créditos mensais (0 se não houver)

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
      return; // boleto/Pix não pago: nada foi concedido; avise o usuário fora da transação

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
      if (subId) await syncSubscription(subId, tx); // status vira past_due/incomplete; avise depois do commit
      return;
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      if (!charge.payment_intent || charge.amount <= 0) return;
      const pi = idOf(charge.payment_intent);
      const granted = await grantedFor(pi, tx);
      if (!granted) return; // não é compra de créditos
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
      return; // tipos não assinados ou sem tratamento: confirma o recebimento
  }
}

// ---------- assinaturas ----------

export async function syncSubscription(subscriptionId: string, tx: PoolClient) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId); // estado atual, seja qual for a ordem dos eventos
  const userId = await userIdForCustomer(idOf(sub.customer), tx) ?? sub.metadata?.user_id;
  if (!userId) throw new Error(`no user for subscription ${sub.id}`); // 500 → o Stripe reenvia quando o vínculo existir
  const item = sub.items.data[0];
  await tx.query(
    `insert into subscriptions (id, user_id, status, price_id, current_period_end, cancel_at_period_end, updated_at)
     values ($1, $2, $3, $4, to_timestamp($5), $6, now())
     on conflict (id) do update set status = excluded.status, price_id = excluded.price_id,
       current_period_end = excluded.current_period_end,
       cancel_at_period_end = excluded.cancel_at_period_end, updated_at = now()`,
    // API >= 2025-03-31: o período fica no item. Versões fixadas mais antigas: sub.current_period_end.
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

// API >= 2025-03-31: invoice.parent.subscription_details.subscription; versões antigas: invoice.subscription.
function subscriptionIdOf(invoice: Stripe.Invoice): string | null {
  const anyInvoice = invoice as any;
  const ref = anyInvoice.parent?.type === "subscription_details"
    ? anyInvoice.parent.subscription_details?.subscription
    : anyInvoice.subscription;
  return ref ? idOf(ref) : null;
}

// ---------- créditos ----------

async function fulfillCreditPurchase(session: Stripe.Checkout.Session, tx: PoolClient) {
  if (session.metadata?.kind !== "credits") return;
  if (session.payment_status !== "paid") return; // boleto/Pix: espere o async_payment_succeeded
  const credits = Number(session.metadata.credits);       // escrito pelo nosso servidor ao criar a sessão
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
  if (ins.rowCount === 0) return; // já concedido por um evento anterior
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

// Retira até `upTo` créditos deste pagamento, menos o que reembolsos/contestações anteriores já tiraram.
// Crédito já gasto não sai (saldo >= 0); a diferença fica em `shortfall` para revisão.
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
