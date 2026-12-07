# Acesso e créditos

Parte da `veritas:stripe-assinaturas`. Invariantes 6 e 7.

## Acesso: o Stripe é a fonte, sua tabela é o cache

O Stripe é dono da verdade sobre a assinatura; o app lê uma cópia local que os
webhooks mantêm em dia.

```ts
// o que o app pergunta a cada requisição: local, rápido, sem rede
export async function planoDe(userId: string): Promise<Plano | null> {
  const r = await db.query(
    `select price_id, status, current_period_end from subscriptions
     where user_id = $1 and status in ('active','trialing','past_due')
     order by current_period_end desc limit 1`, [userId]);
  const s = r.rows[0];
  if (!s) return null;
  if (s.status === "past_due" && !dentroDaCarencia(s.current_period_end)) return null; // carência é decisão de negócio
  return planoPorPrice(s.price_id);   // price → plano na sua configuração
}
```

| Status (Stripe) | Acesso padrão | Observações |
|---|---|---|
| `trialing`, `active` | sim | |
| `past_due` | sim durante a carência que você escolher, depois não | o Stripe está tentando cobrar de novo |
| `incomplete` | não | primeiro pagamento não concluído (ex.: 3DS pendente) |
| `incomplete_expired`, `canceled`, `unpaid`, `paused` | não | |

- `cancel_at_period_end = true` mantém o acesso até o fim do período; mostre
  "termina em <data>" na tela.
- **Job de reconciliação** (diário): liste as assinaturas no Stripe e compare com a
  tabela; corrija a diferença e alerte. Pega webhook perdido ou mal configurado.
- O recurso Entitlements do Stripe (funcionalidades ligadas a produtos, com o
  evento `entitlements.active_entitlement_summary.updated`) é alternativa quando
  você quer as permissões geridas no painel. A regra do cache local continua.

## Créditos: livro-razão + saldo

Schema completo em `templates/schema.sql` (`credit_balances` e `credit_ledger`):

- O **livro-razão** explica cada mudança; o **saldo** é o que o gasto confere. Os
  dois mudam na mesma transação.
- `source unique` transforma reenvio em nada: a mesma sessão de checkout não
  concede duas vezes, o mesmo id de requisição não gasta duas vezes.
  Exemplos de `source`: `checkout:cs_…`, `invoice:in_…`, `spend:<id da requisição>`,
  `refund:ch_…:<valor reembolsado>`, `dispute:dp_…`.
- O `CHECK (balance >= 0)` é a última defesa; o `UPDATE` condicional abaixo é a
  primeira.
- `shortfall` registra o que um reembolso ou contestação não conseguiu retirar
  porque já tinha sido gasto.

### Conceder (compra ou franquia mensal)

```sql
BEGIN;
INSERT INTO credit_ledger (user_id, delta, reason, source, stripe_payment_intent)
VALUES ($1, $2, 'purchase', 'checkout:' || $3, $4)
ON CONFLICT (source) DO NOTHING;
-- só se 1 linha entrou:
INSERT INTO credit_balances (user_id, balance) VALUES ($1, $2)
ON CONFLICT (user_id) DO UPDATE SET balance = credit_balances.balance + EXCLUDED.balance;
COMMIT;
```

Franquia mensal no `invoice.paid`: mesma forma, com `source = 'invoice:' ||
invoice.id`. Se a franquia não usada expira ou acumula é regra de produto; expirar
é um lançamento `adjustment` no fim do período, também chaveado pela fatura.

### Gastar (atômico)

```sql
BEGIN;
INSERT INTO credit_ledger (user_id, delta, reason, source)
VALUES ($1, -$2, 'spend', 'spend:' || $3)       -- $3 = id da requisição/job vindo de quem chama
ON CONFLICT (source) DO NOTHING;
-- 0 linhas → requisição repetida → ROLLBACK, trate como já cobrado
UPDATE credit_balances SET balance = balance - $2
WHERE user_id = $1 AND balance >= $2
RETURNING balance;
-- 0 linhas → crédito insuficiente → ROLLBACK, devolva 402/409
COMMIT;
```

Por que é seguro: no PostgreSQL, o `UPDATE … WHERE balance >= $2` trava a linha;
um gasto concorrente espera e reavalia a condição com o saldo novo. Duas
requisições disputando o último crédito: uma recebe linha de volta, a outra recebe
zero.

A versão quebrada, para trocar assim que aparecer:

```ts
const { balance } = await lerSaldo(userId);            // as duas leem 1
if (balance >= 1) await gravarSaldo(userId, balance - 1); // as duas gravam 0, as duas seguem
```

O mesmo débito atômico em outras camadas:

```ts
// Prisma: uma instrução só, devolve quantas linhas casaram
const { count } = await prisma.creditBalance.updateMany({
  where: { userId, balance: { gte: n } },
  data: { balance: { decrement: n } },
});
if (count === 0) throw new CreditoInsuficiente();
```

```ts
// Drizzle
const linhas = await tx.update(creditBalances)
  .set({ balance: sql`${creditBalances.balance} - ${n}` })
  .where(and(eq(creditBalances.userId, userId), gte(creditBalances.balance, n)))
  .returning({ balance: creditBalances.balance });
if (linhas.length === 0) throw new CreditoInsuficiente();
```

```python
# ORM do Django
alteradas = CreditBalance.objects.filter(user_id=user_id, balance__gte=n).update(balance=F("balance") - n)
if alteradas == 0:
    raise CreditoInsuficiente()
```

Cada um dentro da mesma transação do lançamento no livro-razão
(`prisma.$transaction`, `db.transaction`, `transaction.atomic()`).

### Prisma, de ponta a ponta

`ON CONFLICT DO NOTHING` vira `createMany({ skipDuplicates: true })` (PostgreSQL),
e um `throw` dentro de `$transaction` interativa desfaz tudo.

```ts
// webhook: deduplicação + efeitos numa transação
await prisma.$transaction(async (tx) => {
  const { count } = await tx.stripeEvent.createMany({ data: [{ id: event.id, type: event.type }], skipDuplicates: true });
  if (count === 0) return;                    // já processado
  await tratarEvento(event, tx);              // erro → rollback → a rota devolve 500
});

// conceder uma vez por origem
async function conceder(tx: Prisma.TransactionClient, userId: string, creditos: number, source: string, pi?: string) {
  const { count } = await tx.creditLedger.createMany({
    data: [{ userId, delta: creditos, reason: "purchase", source, stripePaymentIntent: pi }], skipDuplicates: true });
  if (count === 1) await tx.user.update({ where: { id: userId }, data: { credits: { increment: creditos } } });
}

// gastar: idempotente e atômico
class CreditoInsuficiente extends Error {}
async function gastar(userId: string, n: number, requestId: string) {
  return prisma.$transaction(async (tx) => {
    const { count: novo } = await tx.creditLedger.createMany({
      data: [{ userId, delta: -n, reason: "spend", source: `spend:${requestId}` }], skipDuplicates: true });
    if (novo === 0) return { duplicado: true };
    const { count } = await tx.user.updateMany({ where: { id: userId, credits: { gte: n } }, data: { credits: { decrement: n } } });
    if (count === 0) throw new CreditoInsuficiente(); // desfaz o lançamento
    return { duplicado: false };
  });
}
```

- O schema do Prisma não declara `CHECK`; crie numa migration com
  `prisma migrate dev --create-only`:
  `ALTER TABLE "User" ADD CONSTRAINT "credits_non_negative" CHECK ("credits" >= 0);`
- Trava de linha no caminho do reembolso (dentro da transação):

  ```ts
  await tx.$queryRaw`select credits from "User" where id = ${userId} for update`;
  ```
- Testes: os testes com PGlite de `templates/tests/` usam `pg`; com Prisma, rode os
  mesmos cenários num PostgreSQL descartável (ou no adapter de PGlite do Prisma,
  se a sua versão tiver).

### Job longo: reserva e acerto

Para trabalho que leva minutos (geração, exportação), gaste no início com
`source = 'spend:<id do job>'`; se o job falhar por motivo que não é do usuário,
grave um `release` (`source = 'release:<id do job>'`, delta positivo) e devolva os
créditos na mesma transação. Nunca cobre só no fim: o usuário poderia abrir dez
jobs com um crédito.

## Reembolso e contestação

| Evento | Efeito nos créditos (padrão; confirme com o negócio) |
|---|---|
| `charge.refunded` (total) | retira os créditos daquele pagamento que ainda não foram gastos |
| `charge.refunded` (parcial) | retira `floor(creditos_concedidos × valor_reembolsado / valor)` menos o que reembolsos anteriores da mesma cobrança já retiraram |
| `charge.dispute.created` | retira ou congela os créditos daquele pagamento; se quiser, restringe a conta |
| `charge.dispute.closed`, ganha | devolve o que a contestação retirou (lançamento `dispute_won`) |
| Reembolso de assinatura | o acesso segue o status da assinatura depois do reembolso; créditos da franquia daquela fatura seguem a mesma tabela |

Ache a concessão pelo `stripe_payment_intent` (a cobrança traz o seu
`payment_intent`). Chaveie a retirada pelo id do reembolso ou da contestação, para
evento repetido não retirar duas vezes.

Crédito já gasto não deixa o saldo ficar negativo por causa do `CHECK`. Escolha
uma política e escreva. O modelo (`templates/nextjs/handle-event.ts`, função
`revoke`) retira o que sobrou e anota o resto como `shortfall` no lançamento, para
um relatório listar quem foi reembolsado depois de gastar
(`select user_id, sum(shortfall) from credit_ledger group by 1 having sum(shortfall) > 0`).

Alternativas: permitir saldo negativo (tirar o CHECK e bloquear gasto enquanto
negativo) ou marcar a conta para revisão manual. Boleto não pode ser reembolsado
pelo Stripe (ver `ciclo-de-vida-e-brasil.md`): o reembolso acontece fora do Stripe e
precisa de um lançamento `adjustment` feito por ação de admin.

## Testes a escrever

- Dois gastos simultâneos do último crédito: exatamente um passa, saldo 0.
- Mesmo id de requisição duas vezes: cobra uma vez.
- O mesmo `checkout.session.completed` entregue duas vezes (e o
  `async_payment_succeeded` da mesma sessão): crédito concedido uma vez.
- Reembolso parcial e depois total da mesma cobrança: total retirado igual ao
  concedido, nunca mais.
- Saldo nunca negativo (force um gasto maior que o saldo direto no banco e espere o
  CHECK falhar).
