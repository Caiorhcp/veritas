// src/app/billing/actions.ts
// Server Actions that start Checkout and open the Customer Portal.
// Invariant 1: the browser sends a key from an allowlist; the server picks price and credits.
"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { stripe } from "@/server/stripe";
import { requireUser } from "@/server/auth"; // your session helper: returns { id, email } or redirects to login

// Business config lives on the server. lookup_key = the same key in test and live catalogs.
const PLANS = {
  pro_monthly: { lookupKey: "pro_monthly" },
  pro_yearly: { lookupKey: "pro_yearly" },
} as const;
const PACKS = {
  credits_10: { lookupKey: "credits_10", credits: 10 },
  credits_50: { lookupKey: "credits_50", credits: 50 },
} as const;

export async function subscribe(planKey: string) {
  const user = await requireUser();
  const plan = PLANS[planKey as keyof typeof PLANS];
  if (!plan) throw new Error("unknown plan");

  const active = await db.query(
    "select 1 from subscriptions where user_id = $1 and status in ('active','trialing','past_due') limit 1", [user.id]);
  if (active.rowCount) return openPortal(); // change plans in the portal (or your upgrade flow), never a 2nd subscription

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: await customerFor(user),
    client_reference_id: user.id,
    line_items: [{ price: await priceId(plan.lookupKey), quantity: 1 }],
    subscription_data: { metadata: { user_id: user.id } },
    success_url: `${await origin()}/billing?checkout=success`,
    cancel_url: `${await origin()}/pricing?checkout=cancelled`,
  });
  redirect(session.url!);
}

export async function buyCredits(packKey: string) {
  const user = await requireUser();
  const pack = PACKS[packKey as keyof typeof PACKS];
  if (!pack) throw new Error("unknown pack");

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer: await customerFor(user),
    client_reference_id: user.id,
    line_items: [{ price: await priceId(pack.lookupKey), quantity: 1 }],
    metadata: { kind: "credits", credits: String(pack.credits), user_id: user.id }, // read back by the webhook
    success_url: `${await origin()}/billing?checkout=success`, // shows "processing"; the webhook grants
    cancel_url: `${await origin()}/pricing?checkout=cancelled`,
  });
  redirect(session.url!);
}

export async function openPortal() {
  const user = await requireUser();
  const portal = await stripe.billingPortal.sessions.create({
    customer: await customerFor(user),
    return_url: `${await origin()}/billing`,
  });
  redirect(portal.url);
}

// One Customer per user. The idempotency key stops a double click from creating two.
async function customerFor(user: { id: string; email: string }): Promise<string> {
  const found = await db.query("select stripe_customer_id from billing_customers where user_id = $1", [user.id]);
  if (found.rows[0]) return found.rows[0].stripe_customer_id;
  const customer = await stripe.customers.create(
    { email: user.email, metadata: { user_id: user.id } },
    { idempotencyKey: `customer-create-${user.id}` },
  );
  await db.query(
    "insert into billing_customers (user_id, stripe_customer_id) values ($1, $2) on conflict (user_id) do nothing",
    [user.id, customer.id],
  );
  const row = await db.query("select stripe_customer_id from billing_customers where user_id = $1", [user.id]);
  return row.rows[0].stripe_customer_id;
}

// shortcut: per-instance cache; restart (or redeploy) after changing prices in the Dashboard.
const priceCache = new Map<string, string>();
async function priceId(lookupKey: string): Promise<string> {
  const cached = priceCache.get(lookupKey);
  if (cached) return cached;
  const { data } = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  if (!data[0]) throw new Error(`no active price with lookup_key ${lookupKey}`);
  priceCache.set(lookupKey, data[0].id);
  return data[0].id;
}

async function origin() {
  // Prefer a configured URL; the Host header is client-controlled.
  return process.env.APP_URL ?? `https://${(await headers()).get("host")}`;
}
