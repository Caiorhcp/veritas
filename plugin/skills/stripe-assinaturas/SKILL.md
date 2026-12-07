---
name: stripe-assinaturas
description: Use ao construir, revisar ou depurar cobrança com Stripe num app web - assinaturas, planos, pacotes de créditos avulsos ou pré-pagos, Stripe Checkout ou Elements, webhooks (assinatura que não confere, evento duplicado ou fora de ordem, problema de corpo cru), liberar acesso depois do pagamento, crédito gasto duas vezes, portal do cliente, upgrade, downgrade e proporcional, cancelamento, pagamento recusado e cobrança de inadimplentes, reembolso e contestação, modo de teste com Stripe CLI e test clocks, ir para produção, ou particularidades do Brasil (BRL, Pix, boleto, NFS-e). Next.js App Router em primeiro lugar, com notas para NestJS, Django e Hono.
license: MIT
metadata:
  escopo: especialista
  author: Caio Gonçalves
  summary: Construa ou audite assinaturas e créditos avulsos no Stripe do jeito que aguenta produção - webhook verificado, entrega idempotente, livro-razão de créditos com débito atômico, acesso por plano, ciclo de vida e Brasil.
  tags:
  - stripe
  - assinaturas
  - cobranca
  - pagamentos
  - webhooks
  - creditos
  - saas
  - nextjs
  - nestjs
  - django
  - hono
  - pix
  - boleto
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Stripe: assinaturas e créditos

Você constrói ou audita uma integração com o Stripe que vende **assinaturas**
e/ou **créditos avulsos**, de forma que dinheiro e acesso continuem batendo quando
o webhook chega duas vezes, atrasado, fora de ordem, ou enquanto duas requisições
disputam o último crédito.

Os fatos sobre o Stripe nesta skill foram conferidos em docs.stripe.com em
30/11/2026. O Stripe muda com frequência (versões de API, flags da CLI, formato
de evento): quando a versão de API ou o SDK do projeto for outro, abra a página
citada e siga o que ela diz.

## Limites

- **Só modo de teste.** Você trabalha com chaves de sandbox (`sk_test_`,
  `rk_test_`) por variável de ambiente. Chave, webhook e preço de produção são
  configurados por uma pessoa; você entrega o checklist
  ([produção](references/testes-e-producao.md#indo-para-produção)).
- Valor de segredo nunca aparece em código, log, commit ou chat: cite o nome da
  variável (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`).
- Mudar quanto as pessoas pagam (preço, política de proporcional, reembolso de
  crédito já gasto) é decisão de negócio: proponha, não escolha calado.

## As sete invariantes

Toda integração em que você mexer precisa cumprir estas. Na auditoria, cada uma é
uma seção do relatório; na construção, cada uma é um teste.

1. **O servidor escolhe o preço.** O cliente manda a *chave* de um plano ou pacote
   de uma lista fechada; o servidor converte em Price (por variável de ambiente ou
   `lookup_key`). Valor, moeda e quantidade de créditos nunca vêm do navegador.
2. **Quem entrega é o webhook.** Acesso e crédito são concedidos a partir de
   evento verificado, nunca pelo redirecionamento do `success_url` ou por chamada
   do cliente. A página de retorno pode chamar a mesma função de entrega, o que é
   seguro por causa da 4.
3. **Assinatura conferida no corpo cru.** Verifique o `Stripe-Signature` contra
   os bytes exatos recebidos, antes de qualquer parse de JSON; falhou, 400.
4. **Idempotente duas vezes.** Deduplicar por `event.id` na mesma transação dos
   efeitos, *e* chavear cada efeito pelo objeto de negócio (id da sessão de
   checkout, da fatura, do reembolso), porque o Stripe pode emitir dois eventos
   diferentes para a mesma mudança.
5. **Independente de ordem.** Nunca conte com a ordem dos eventos. Para estado de
   assinatura, busque o objeto atual no Stripe (ou trate o evento como aviso de
   "algo mudou") e grave o estado inteiro.
6. **Acesso lido localmente.** A requisição confere o plano nas suas tabelas,
   mantidas por webhook e por um job de reconciliação; nada de chamar a API do
   Stripe a cada página.
7. **Créditos são livro-razão com débito atômico.** Livro-razão só de inserção,
   com chave de origem única por lançamento, saldo com `CHECK (saldo >= 0)`, e
   `UPDATE … WHERE saldo >= n` condicional para gastar. Ler, comparar no código e
   gravar é bug de gasto duplo.

## Fluxo

### Construindo

1. **Catálogo** — produtos, preços recorrentes, pacotes de crédito, lookup keys,
   Checkout ou Elements, cliente ↔ usuário:
   [`references/catalogo-e-checkout.md`](references/catalogo-e-checkout.md).
   Pronto quando: todo plano e pacote tem um Price referenciado só pelo servidor,
   e cada usuário corresponde a no máximo um Customer.
2. **Schema** — copie e adapte [`templates/schema.sql`](templates/schema.sql)
   (clientes, eventos processados, cache de assinaturas, saldo e livro-razão).
3. **Webhook** — corpo cru por framework, deduplicação, lista de eventos, ordem:
   [`references/webhooks.md`](references/webhooks.md). Modelos Next.js:
   [`templates/nextjs/webhook-route.ts`](templates/nextjs/webhook-route.ts) e
   [`templates/nextjs/handle-event.ts`](templates/nextjs/handle-event.ts).
   Pronto quando: todo tipo de evento assinado tem tratamento, todo tratamento é
   idempotente, e tipo desconhecido recebe 200.
4. **Checkout e portal** — server actions:
   [`templates/nextjs/billing-actions.ts`](templates/nextjs/billing-actions.ts).
5. **Acesso e créditos** — regras de acesso, livro-razão, débito, reembolso e
   contestação: [`references/acesso-e-creditos.md`](references/acesso-e-creditos.md),
   código em [`templates/credits.ts`](templates/credits.ts). Testes prontos:
   [`templates/tests/`](templates/tests/) (eventos e créditos num PostgreSQL em
   processo, via PGlite, e um teste de concorrência em PostgreSQL de verdade).
6. **Ciclo de vida** — upgrade, proporcional, cancelar no fim do período,
   pagamento recusado, Brasil (BRL, Pix, boleto, NFS-e):
   [`references/ciclo-de-vida-e-brasil.md`](references/ciclo-de-vida-e-brasil.md).
7. **Teste** — CLI, triggers, cartões de teste, test clocks e o checklist de
   [`templates/checklist-de-testes.md`](templates/checklist-de-testes.md):
   [`references/testes-e-producao.md`](references/testes-e-producao.md).
   Pronto quando: toda linha do checklist rodou ou está "não se aplica" com motivo.

### Auditando uma integração existente

1. Localize: criação do checkout, rota(s) de webhook, tudo que concede acesso ou
   crédito, tudo que gasta crédito, a criação do cliente Stripe, os nomes das
   variáveis de ambiente.
   `rg -n "stripe|checkout\.sessions|constructEvent|webhook|billingPortal|credit|saldo|balance"`.
2. Confira cada invariante no código, mais a lista de bugs abaixo.
3. Escreva os achados no formato abaixo, do mais grave ao mais leve, em
   `docs/cobranca/auditoria-AAAA-MM-DD.md` (ou onde a pessoa pedir), usando
   [`templates/relatorio-auditoria.md`](templates/relatorio-auditoria.md).
4. Pedida a correção: um achado por commit, cada um com teste que falha antes
   (evento duplicado, gasto concorrente, assinatura adulterada). Sem git: liste os
   arquivos alterados por achado no relatório. Teste que você não conseguiu rodar
   fica marcado `escrito, não rodado`, com o comando para rodar.
5. **Estrago passado.** Bug nas invariantes 1, 2, 4 e 7 quase sempre já custou
   dinheiro. Inclua a seção "Reparo": a consulta que lista concessões suspeitas
   (várias por sessão de checkout, concessão sem sessão paga, sessões com valor
   fora do catálogo) e os lançamentos de ajuste a gravar **depois** que uma
   pessoa aprovar. Nunca corrija saldo por conta própria.

Produto **só de créditos** (sem assinatura): as invariantes 5 e 6 ficam `não se
aplica` no relatório, o tratamento de eventos fica só com checkout, reembolso e
contestação, e as linhas de assinatura do checklist ficam `não se aplica (sem
assinatura)`.

Pronto quando: cada invariante tem veredito (vale / quebrada em `arquivo:linha` /
não se aplica) e todo tratamento de evento e toda escrita de crédito foi lida.

## Bugs para caçar (vistos em integrações reais)

| Bug | Como aparece no código | Invariante |
|---|---|---|
| Corpo lido como JSON antes de verificar | `await req.json()` / `express.json()` / `request.data` do DRF antes do `constructEvent` | 3 |
| Verificar o corpo reserializado | `constructEvent(JSON.stringify(await req.json()), …)`: passa na revisão, falha em todo evento real (bytes diferentes) | 3 |
| Verificação pulada "em dev" | `if (process.env.NODE_ENV !== 'production')` em volta da verificação | 3 |
| Sem deduplicação | credita a cada entrega | 4 |
| Deduplicação fora da transação | id do evento gravado depois dos efeitos, ou em outra transação | 4 |
| Entrega no redirecionamento | crédito concedido na página do `success_url` a partir de `?session_id=` sem conferir `payment_status` | 2 |
| Métodos com confirmação posterior ignorados | só `checkout.session.completed`; boleto/Pix pagam depois, em `checkout.session.async_payment_succeeded` | 2 |
| Valor escolhido pelo cliente | `unit_amount` ou `price` vindo do corpo da requisição | 1 |
| Gasto lendo e depois gravando | `const s = await saldo(); if (s >= n) gravar(s - n)` | 7 |
| Estado pela ordem dos eventos | `customer.subscription.updated` sobrescreve um `deleted` mais novo | 5 |
| Stripe a cada requisição | `stripe.subscriptions.retrieve` dentro do middleware | 6 |
| Dois Customers por usuário | `customers.create` a cada checkout | 1 (vínculo) |
| 200 na falha | `try { … } catch { return 200 }`: o Stripe nunca reenvia | 4 |
| Campos de API antigos | `invoice.subscription` / `subscription.current_period_end` lidos em API ≥ 2025-03-31 | — |

## Formato do achado

```
### C-02 [P0] Crédito pode ser gasto duas vezes sob concorrência
- Onde: src/server/creditos.ts:41
- O que acontece: lê o saldo, compara no JS e grava; duas requisições em paralelo passam
- Invariante: 7 (débito atômico)
- Correção: UPDATE … WHERE saldo >= $n RETURNING saldo condicional (templates/credits.ts)
- Teste: dois gastos simultâneos do último crédito → exatamente um passa
```

| Gravidade | Regra | Exemplos |
|---|---|---|
| **P0** | alguém pode ficar com dinheiro ou acesso sem pagar, ou pagar e não receber | preço escolhido pelo cliente; concessão duplicada (evento ou redirecionamento); boleto não pago creditado; pagamento reembolsado ou contestado mantém os créditos; gasto duplo; verificação pulada |
| **P1** | o estado erra só com falha, reenvio ou ordem, sem ganho direto | erro devolve 200 (sem reenvio); status da assinatura sobrescrito por evento antigo |
| **P2** | robustez e operação | sem job de reconciliação; sem vínculo de Customer; crédito perdido quando o job falha; sem alerta |
| **P3** | higiene | versão de API não fixada; URL de retorno montada com cabeçalho da requisição |

## Notas por stack

Next.js App Router é o modelo principal. Corpo cru e onde fica o tratamento em
**NestJS**, **Django** e **Bun + Hono** estão em
[`references/webhooks.md`](references/webhooks.md#corpo-cru-por-framework); os
padrões SQL de `acesso-e-creditos.md` têm equivalentes em Prisma (deduplicação do
webhook, concessão e débito completos), Drizzle e ORM do Django. Uma coluna de
saldo que já existe (por exemplo `User.credits`) pode continuar sendo o saldo,
desde que toda escrita passe pelas funções de conceder/gastar com lançamento no
livro-razão e a coluna ganhe `CHECK (credits >= 0)` numa migration.

## Entrega

Termine com: o que foi construído ou achado (por invariante), a situação do
checklist de testes, as variáveis de ambiente que a pessoa precisa definir (só os
nomes) e os passos de painel que só uma pessoa faz (endpoint de webhook,
configuração do portal, chaves de produção).
