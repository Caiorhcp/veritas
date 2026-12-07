// Template from veritas-en:stripe-subscriptions. Place next to handle-event.ts, credits.ts and schema.sql (adjust imports). Needs: vitest, @electric-sql/pglite.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("@/server/stripe", () => ({
  stripe: {
    subscriptions: {
      retrieve: vi.fn(async (id: string) => ({
        id,
        customer: "cus_1",
        status: "active",
        cancel_at_period_end: false,
        metadata: {},
        items: { data: [{ price: { id: "price_pro" }, current_period_end: 1900000000 }] },
      })),
    },
  },
}));
vi.mock("@/server/billing/plans", () => ({ allowanceForPrice: (p: string) => (p === "price_pro" ? 20 : 0) }));
import { handleStripeEvent } from "./handle-event";
import { pglitePool } from "./pglite-pool";
const db = pglitePool();
const U = "11111111-1111-1111-1111-111111111111";
const bal = async () =>
  (await db.query("select balance from credit_balances where user_id = $1", [U])).rows[0]?.balance ?? 0;
async function run(ev: any) {
  const tx = await db.connect();
  try {
    await tx.query("begin");
    await handleStripeEvent(ev, tx);
    await tx.query("commit");
  } catch (e) {
    await tx.query("rollback");
    throw e;
  } finally {
    tx.release();
  }
}
const session = (status: string) => ({
  id: "cs_1",
  mode: "payment",
  payment_status: status,
  customer: "cus_1",
  client_reference_id: U,
  payment_intent: "pi_1",
  metadata: { kind: "credits", credits: "10", user_id: U },
});
beforeAll(async () => {
  await db.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
});
describe("handleStripeEvent", () => {
  it("boleto: completed(unpaid) grants nothing; async_succeeded grants once even if both events repeat", async () => {
    await run({ type: "checkout.session.completed", data: { object: session("unpaid") } });
    expect(await bal()).toBe(0);
    await run({ type: "checkout.session.async_payment_succeeded", data: { object: session("paid") } });
    await run({ type: "checkout.session.async_payment_succeeded", data: { object: session("paid") } });
    await run({ type: "checkout.session.completed", data: { object: session("paid") } });
    expect(await bal()).toBe(10);
  });
  it("partial then full refund revokes proportionally, never more than granted", async () => {
    await run({
      type: "charge.refunded",
      data: { object: { id: "ch_1", payment_intent: "pi_1", amount: 1000, amount_refunded: 500 } },
    });
    expect(await bal()).toBe(5);
    await run({
      type: "charge.refunded",
      data: { object: { id: "ch_1", payment_intent: "pi_1", amount: 1000, amount_refunded: 500 } },
    });
    expect(await bal()).toBe(5);
    await run({
      type: "charge.refunded",
      data: { object: { id: "ch_1", payment_intent: "pi_1", amount: 1000, amount_refunded: 1000 } },
    });
    expect(await bal()).toBe(0);
  });
  it("refund after credits were spent records a shortfall instead of going negative", async () => {
    const s = { ...session("paid"), id: "cs_2", payment_intent: "pi_2" };
    await run({ type: "checkout.session.completed", data: { object: s } });
    await db.query("update credit_balances set balance = balance - 7 where user_id = $1", [U]);
    await run({
      type: "charge.refunded",
      data: { object: { id: "ch_2", payment_intent: "pi_2", amount: 1000, amount_refunded: 1000 } },
    });
    expect(await bal()).toBe(0);
    const r = await db.query("select delta, shortfall from credit_ledger where source = 'refund:ch_2:1000'");
    expect(r.rows[0]).toMatchObject({ delta: -3, shortfall: 7 });
  });
  it("invoice.paid grants allowance once per invoice and syncs the subscription", async () => {
    await db.query(
      "insert into billing_customers (user_id, stripe_customer_id) values ($1, 'cus_1') on conflict do nothing",
      [U],
    );
    const inv = {
      id: "in_1",
      parent: { type: "subscription_details", subscription_details: { subscription: "sub_1" } },
    };
    await run({ type: "invoice.paid", data: { object: inv } });
    await run({ type: "invoice.paid", data: { object: inv } });
    expect(await bal()).toBe(20);
    const s = await db.query("select status, price_id from subscriptions where id = 'sub_1'");
    expect(s.rows[0]).toMatchObject({ status: "active", price_id: "price_pro" });
  });
  it("dispute takes back remaining credits and a won dispute restores them", async () => {
    const s = { ...session("paid"), id: "cs_3", payment_intent: "pi_3" };
    await run({ type: "checkout.session.completed", data: { object: s } });
    const before = await bal();
    await run({ type: "charge.dispute.created", data: { object: { id: "dp_1", payment_intent: "pi_3" } } });
    expect(await bal()).toBe(before - 10);
    await run({
      type: "charge.dispute.closed",
      data: { object: { id: "dp_1", payment_intent: "pi_3", status: "won" } },
    });
    expect(await bal()).toBe(before);
  });
});
