// src/app/billing/actions.ts
// Server Actions que abrem o Checkout e o Portal do cliente.
// Invariante 1: o navegador manda uma chave da lista fechada; o servidor escolhe preço e créditos.
"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { stripe } from "@/server/stripe";
import { requireUser } from "@/server/auth"; // seu helper de sessão: devolve { id, email } ou manda para o login

// Configuração de negócio fica no servidor. lookup_key = a mesma chave nos catálogos de teste e produção.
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
  if (active.rowCount) return openPortal(); // troca de plano pelo portal (ou seu fluxo de upgrade), nunca uma 2ª assinatura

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
    metadata: { kind: "credits", credits: String(pack.credits), user_id: user.id }, // lido de volta pelo webhook
    success_url: `${await origin()}/billing?checkout=success`, // mostra "processando"; quem concede é o webhook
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

// Um Customer por usuário. A chave de idempotência impede o clique duplo de criar dois.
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

// shortcut: cache por instância; reinicie (ou faça deploy) depois de mudar preços no painel.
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
  // Prefira a URL configurada; o cabeçalho Host é controlado pelo cliente.
  return process.env.APP_URL ?? `https://${(await headers()).get("host")}`;
}
