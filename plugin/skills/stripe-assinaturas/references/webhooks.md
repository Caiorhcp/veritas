# Webhooks

Parte da `veritas:stripe-assinaturas`. Conferido em https://docs.stripe.com/webhooks,
https://docs.stripe.com/events/how-events-work e
https://docs.stripe.com/billing/subscriptions/webhooks em 30/11/2026.

## Fatos que definem o desenho

- O Stripe assina cada entrega no cabeçalho `Stripe-Signature` (HMAC-SHA256 sobre
  `timestamp.corpoCru`). A verificação precisa do corpo **sem nenhuma alteração**;
  fazer parse e reserializar quebra. Os SDKs oficiais verificam para você
  (`stripe.webhooks.constructEvent` no Node, `stripe.Webhook.construct_event` no
  Python), com tolerância padrão de 5 minutos no timestamp; nunca use tolerância 0.
- Cada endpoint e cada modo (teste/produção) tem seu `whsec_`; o listener da Stripe
  CLI imprime outro.
- A entrega é **pelo menos uma vez** e **sem ordem garantida**. Em produção o
  Stripe reenvia com espera crescente por até três dias; na sandbox, algumas vezes
  ao longo de horas. Devolva `2xx` só com o evento tratado; `4xx/5xx` ou timeout
  agenda reenvio. Redirecionamento (`3xx`) conta como falha.
- O Stripe pode emitir dois eventos distintos para a mesma mudança: deduplique pelo
  objeto de negócio também, além do `event.id`.
- Responda rápido. Trabalho pesado (e-mail, PDF, chamada a terceiro) vai para fila
  ou roda depois da resposta, chaveado pelo id do evento.
- Framework com proteção CSRF (Django, Rails) isenta só a rota do webhook.

## Snapshot ou thin

| | Snapshot | Thin |
|---|---|---|
| Conteúdo | objeto inteiro como estava no momento (`data.object`, `previous_attributes`) | tipo, id e `related_object`; você busca o objeto atual |
| Versão | segue a versão de API da conta/endpoint | sem versão |
| Recomendação do Stripe | quando uma ferramenta precisa do payload completo ou você usa `previous_attributes` | integrações novas |
| Eventos clássicos de cobrança | `customer.subscription.updated`, `invoice.paid`, … | disponíveis como `v1.customer.subscription.updated`, `v1.invoice.paid`, … |

Um endpoint recebe um formato só. Os modelos desta skill usam **snapshot** com
`constructEvent` e, mesmo assim, buscam a assinatura atual antes de gravar estado
(invariante 5); migrar para thin depois muda só a etapa de leitura do evento. Para
thin, use o parser de "event notification" do seu SDK e `fetchRelatedObject()`;
confira os nomes no README da versão do SDK instalada.

## Eventos a assinar

| Evento | Por quê | O tratamento faz |
|---|---|---|
| `checkout.session.completed` | checkout concluído | `mode=payment` e `payment_status=paid` → entrega créditos; `mode=subscription` → sincroniza a assinatura |
| `checkout.session.async_payment_succeeded` | boleto/Pix pagos depois | entrega créditos |
| `checkout.session.async_payment_failed` | boleto/Pix venceu ou falhou | avisa; nada a retirar |
| `customer.subscription.created` / `.updated` / `.deleted` | status, plano ou cancelamento mudou | busca a assinatura e grava o estado local |
| `invoice.paid` | período pago (primeiro ou renovação) | sincroniza; concede a franquia do período, chaveada pelo id da fatura |
| `invoice.payment_failed` | renovação recusada | `past_due` (pela sincronização), aviso, link para o portal |
| `invoice.payment_action_required` | o banco pede autenticação (3DS) | e-mail com o link da fatura hospedada |
| `customer.subscription.trial_will_end` | teste acaba em 3 dias | aviso |
| `charge.refunded` | reembolso total ou parcial | retira créditos não gastos, na proporção |
| `charge.dispute.created` / `charge.dispute.closed` | contestação aberta / decidida | congela ou retira créditos; devolve se ganhar |

Assine só o que trata; tipo desconhecido recebe `200` mesmo assim.

## Idempotência que aguenta concorrência

Grave o id do evento **primeiro, na mesma transação dos efeitos**:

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
  -- 0 linhas → já processado → ROLLBACK, devolve 200
  ... efeitos (cada um chaveado pelo id de negócio, ON CONFLICT DO NOTHING) ...
COMMIT → devolve 200
erro: ROLLBACK → devolve 500 (o Stripe reenvia; o id não ficou gravado)
```

Duas entregas simultâneas do mesmo evento: o segundo `INSERT` espera a chave
primária até o primeiro dar commit, encontra o conflito e não faz nada. Gravar o id
*depois* dos efeitos, ou em outra transação, reabre a janela de concessão dupla.

Se o trabalho for para uma fila, a mesma regra vale para o job: os efeitos dele e
a marca de "feito" entram no mesmo commit.

## Ordem: sincronize, não reproduza

Trate evento de assinatura como "esta assinatura mudou" e grave o estado que você
busca agora:

```ts
async function sincronizarAssinatura(subscriptionId: string, tx: Tx) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const item = sub.items.data[0];
  await tx.query(
    `insert into subscriptions (id, user_id, status, price_id, current_period_end, cancel_at_period_end, updated_at)
     values ($1, $2, $3, $4, to_timestamp($5), $6, now())
     on conflict (id) do update set status = excluded.status, price_id = excluded.price_id,
       current_period_end = excluded.current_period_end, cancel_at_period_end = excluded.cancel_at_period_end,
       updated_at = now()`,
    [sub.id, await usuarioDoCliente(String(sub.customer), tx), sub.status, item.price.id,
     item.current_period_end, sub.cancel_at_period_end],
  );
}
```

Versão de API (2025-03-31.basil em diante): o período de cobrança fica nos
**itens** da assinatura (`items.data[].current_period_end`), e a assinatura de uma
fatura está em `invoice.parent.subscription_details.subscription` (depois de
conferir `parent.type === "subscription_details"`), não em `invoice.subscription`.
Veja a versão fixada (`new Stripe(chave, { apiVersion })` ou o padrão da conta)
antes de escrever acesso a campo.
https://docs.stripe.com/changelog/basil/2025-03-31/deprecate-subscription-current-period-start-and-end ·
https://docs.stripe.com/changelog/basil/2025-03-31/adds-new-parent-field-to-invoicing-objects

## Corpo cru por framework

### Next.js App Router (Route Handler)

```ts
export const runtime = "nodejs";
export async function POST(req: Request) {
  const payload = await req.text();                       // cru, antes de tudo
  const sig = req.headers.get("stripe-signature") ?? "";
  const event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  // ...
}
```

No runtime Edge, use `await stripe.webhooks.constructEventAsync(...)` (cripto
assíncrona). Modelo completo: `templates/nextjs/webhook-route.ts`. A rota não pode
ficar atrás de middleware de login, proteção de deploy ou redirecionamento (barra
no fim, `www`): o Stripe trata `3xx` como falha.

### NestJS

```ts
// main.ts
const app = await NestFactory.create(AppModule, { rawBody: true });

// stripe-webhook.controller.ts
@Post("stripe/webhook")
@HttpCode(200)
async receber(@Req() req: RawBodyRequest<Request>, @Headers("stripe-signature") sig: string) {
  let event: Stripe.Event;
  try {
    event = this.stripe.webhooks.constructEvent(req.rawBody!, sig, this.config.getOrThrow("STRIPE_WEBHOOK_SECRET"));
  } catch {
    throw new BadRequestException("assinatura inválida");
  }
  await this.cobranca.processar(event);   // deduplicação + efeitos numa transação; erro → 500
  return { received: true };
}
```

Tire a rota de guards globais que exigem usuário e de interceptors que logam corpo.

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
        cobranca.processar(event)   # transaction.atomic(): insert de deduplicação + efeitos
    except Exception:
        return HttpResponse(status=500)
    return HttpResponse(status=200)
```

Use view Django comum: no DRF, ler `request.data` antes deixa `request.body`
indisponível. O caminho da classe de exceção muda entre versões do `stripe-python`;
siga a versão instalada.

### Bun + Hono

```ts
app.post("/stripe/webhook", async (c) => {
  const payload = await c.req.text();
  const sig = c.req.header("stripe-signature") ?? "";
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return c.json({ error: "assinatura inválida" }, 400);
  }
  await processarEvento(event);   // erro → Hono devolve 500 → o Stripe reenvia
  return c.json({ received: true });
});
```

Em runtime só com Web Crypto (Cloudflare Workers), passe
`Stripe.createSubtleCryptoProvider()` como provedor de cripto. Registre a rota antes
de qualquer middleware que consuma o corpo (validador, logger de corpo).

### Express (para referência)

`app.post("/stripe/webhook", express.raw({ type: "application/json" }), handler)`,
registrado antes de `app.use(express.json())`.

## Teste local

```bash
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted,invoice.paid,invoice.payment_failed,charge.refunded \
  --forward-to localhost:3000/api/stripe/webhook
```

Versões recentes da CLI exigem escolher os eventos (`--events`, `--all-snapshot`
ou `--all-thin`) junto com `--forward-to`. O listener imprime um `whsec_` desta
sessão: ele vai no `.env.local`, não é o segredo do endpoint do painel. Mais em
`testes-e-producao.md`.
