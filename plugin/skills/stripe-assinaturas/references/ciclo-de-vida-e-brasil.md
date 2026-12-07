# Ciclo de vida da assinatura e Brasil

Parte da `veritas:stripe-assinaturas`. Conferido em docs.stripe.com em 30/11/2026.

## Upgrade, downgrade e proporcional

Troque o preço no item da assinatura que já existe; nunca crie uma segunda
assinatura para o mesmo usuário.

```ts
const sub = await stripe.subscriptions.retrieve(subscriptionId);
await stripe.subscriptions.update(subscriptionId, {
  items: [{ id: sub.items.data[0].id, price: novoPriceId }],
  proration_behavior: "create_prorations", // padrão; ou "always_invoice" / "none"
});
```

| `proration_behavior` | Efeito | Uso típico |
|---|---|---|
| `create_prorations` (padrão) | créditos/débitos proporcionais entram na **próxima** fatura | downgrade, mudança no meio do ciclo cobrada depois |
| `always_invoice` | o proporcional é faturado e cobrado **agora** | upgrade que você quer pago antes de liberar |
| `none` | sem proporcional | a troca vale, o preço só muda no próximo ciclo |

Mostre o valor antes de confirmar com a API de prévia de fatura (os métodos antigos
de "upcoming invoice" foram substituídos na API 2025-03-31). Libere o plano maior
pelo status sincronizado via webhook, não só pela resposta da API, para um
proporcional recusado não liberar acesso.
Docs: https://docs.stripe.com/billing/subscriptions/prorations

Downgrade só no fim do período (política comum): use subscription schedule ou
guarde a troca pendente e aplique no fim do período; mantenha simples até o negócio
pedir mais.

## Cancelamento

- **No fim do período** (o comum em SaaS): `stripe.subscriptions.update(id, {
  cancel_at_period_end: true })`. Desfaz com `false` antes do fim. O acesso segue
  até o `current_period_end` do item; o `customer.subscription.deleted` chega quando
  de fato termina.
- **Em data marcada**: `cancel_at: <timestamp unix>`.
- **Na hora**: `stripe.subscriptions.cancel(id)` (reembolso é outra decisão).
- **Exclusão da conta** no seu app cancela as assinaturas ativas na hora, para
  ninguém ser cobrado por conta que não existe mais.
Docs: https://docs.stripe.com/billing/subscriptions/cancel

## Pagamento recusado e cobrança de inadimplentes

- Renovação recusada deixa a assinatura `past_due` e o Stripe tenta de novo. Contas
  novas começam com Smart Retries (o Stripe documenta até 8 tentativas em 2
  semanas por padrão; confira a configuração da sua conta); o desfecho depois da
  última tentativa (`canceled`, `unpaid`, continua `past_due`, ou `paused`) segue a
  configuração de Billing.
  https://docs.stripe.com/billing/revenue-recovery/smart-retries
- Ligue no painel os e-mails de pagamento recusado e de cartão vencendo, ou mande
  os seus no `invoice.payment_failed`, com link para o portal.
- `invoice.payment_action_required`: o banco pede 3DS; mande o link da fatura
  hospedada.
- A carência de acesso em `past_due` é decisão de produto; deixe na configuração.

## Reembolso

Pelo painel ou `stripe.refunds.create({ payment_intent })`. Os créditos são
tratados pelo webhook `charge.refunded` (ver `acesso-e-creditos.md`), então painel
e API seguem o mesmo caminho.

## Brasil

| Tema | O que a documentação diz (30/11/2026) | O que muda no código |
|---|---|---|
| Moeda | preços em BRL | valores em centavos (`unit_amount: 4990` = R$ 49,90) |
| Cartão | fluxo padrão de cartão | padrão para assinatura |
| **Pix**, avulso | suportado no Checkout (hospedado, embutido, Payment Links); só BRL, cliente no Brasil; mínimo R$ 0,50; máximo padrão por volta do equivalente a US$ 3.000; alguns ramos de negócio proibidos | confirmação posterior: trate `checkout.session.async_payment_succeeded` |
| **Pix**, recorrente | **Pix Automático**: o cliente aprova uma autorização no app do banco; cada cobrança tem aviso prévio (3 dias) e pode ficar dias em `processing` | não libere o próximo período antes do `invoice.paid`; espere `processing` mais longo |
| **Boleto** | a conta Stripe precisa ser do Brasil; BRL; de R$ 5,00 a R$ 49.999,99; confirmação em até 1 dia útil; vence em 3 dias por padrão (configurável); funciona com Checkout, Invoicing e Billing; **sem reembolso e sem cobrança off-session** | entrega assíncrona; reembolso fora do Stripe (lançamento `adjustment` pelo admin); renovação por boleto é uma fatura que o cliente paga a cada período |
| Stripe Tax | o Brasil **não** está entre os países atendidos | imposto e documento fiscal ficam fora do Stripe |
| **NFS-e** | não é recurso do Stripe; fatura ou recibo do Stripe não é documento fiscal brasileiro | emita a NFS-e pelo sistema da prefeitura ou por um provedor de NFS-e, disparada no `invoice.paid` / pagamento entregue, chaveada pelo id da fatura para sair uma vez só; pergunte ao contador quais eventos e dados são exigidos |

Fontes: https://docs.stripe.com/payments/pix ·
https://docs.stripe.com/payments/pix/pix-automatico ·
https://docs.stripe.com/payments/boleto ·
https://docs.stripe.com/tax/supported-countries

A disponibilidade de cada meio depende do país da conta e da configuração do
painel; confira a página de meios de pagamento no painel antes de prometer Pix ou
boleto aos usuários.
