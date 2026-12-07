// src/app/api/stripe/webhook/route.ts
// Webhook do Stripe para Next.js App Router. Parte da veritas:stripe-assinaturas.
// Invariantes: corpo cru verificado antes do parse (3); id do evento deduplicado na mesma
// transação dos efeitos (4); falha devolve 500 para o Stripe reenviar.

import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/server/db";               // pg Pool
import { stripe } from "@/server/stripe";       // new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: ... })
import { handleStripeEvent } from "@/server/billing/handle-event";

export const runtime = "nodejs";               // Edge: use constructEventAsync
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "missing signature" }, { status: 400 });

  const payload = await req.text();            // os bytes exatos que o Stripe assinou; nunca req.json() antes

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const tx = await db.connect();
  try {
    await tx.query("begin");
    const fresh = await tx.query(
      "insert into stripe_events (id, type) values ($1, $2) on conflict (id) do nothing",
      [event.id, event.type],
    );
    if (fresh.rowCount === 0) {                // já processado (ou processado em paralelo e já com commit)
      await tx.query("rollback");
      return NextResponse.json({ received: true, duplicate: true });
    }
    await handleStripeEvent(event, tx);
    await tx.query("commit");
    return NextResponse.json({ received: true });
  } catch (err) {
    await tx.query("rollback").catch(() => {});
    // só ids: o payload tem nome, e-mail e endereço
    console.error("stripe webhook failed", { eventId: event.id, type: event.type, error: (err as Error).message });
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  } finally {
    tx.release();
  }
}
