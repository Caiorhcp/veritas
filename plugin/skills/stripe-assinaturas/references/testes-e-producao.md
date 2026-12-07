# Testes e ida para produção

Parte da `veritas:stripe-assinaturas`. Conferido em docs.stripe.com em 30/11/2026.

## Três camadas de teste

1. **Unidade/integração, sem rede** — eventos gravados ou montados à mão entrando
   no tratamento, com banco de teste: duplicados, fora de ordem, gastos
   simultâneos, reembolso parcial. Pegam a maior parte dos bugs de dinheiro e rodam
   no CI. Prontos em `templates/tests/`.
2. **Caminho da assinatura** — monte um payload assinado no teste com o helper do
   SDK (Node: `stripe.webhooks.generateTestHeaderString({ payload, secret })`) e
   confira: válido → 200; corpo adulterado → 400; sem cabeçalho → 400.
3. **Ponta a ponta na sandbox** — Stripe CLI encaminhando, Checkout de verdade com
   cartão de teste, test clocks para renovação.

## Stripe CLI

```bash
stripe login
stripe listen --events <lista separada por vírgula> --forward-to localhost:3000/api/stripe/webhook
stripe trigger checkout.session.completed
stripe trigger invoice.payment_failed
stripe events resend evt_123 --webhook-endpoint=we_123   # reenviar uma entrega
```

- `--forward-to` exige escolher eventos (`--events`, `--all-snapshot` ou
  `--all-thin`) nas versões recentes da CLI. https://docs.stripe.com/cli/listen
- O `whsec_` impresso pelo `stripe listen` é só para uso local.
- O `stripe trigger` cria objetos de exemplo que não batem com seus usuários; use
  para testar leitura e deduplicação. Para fluxo ligado a usuário, passe pelo seu
  Checkout com cartão de teste.

## Cartões de teste (sandbox)

| Cartão | Comportamento | Para |
|---|---|---|
| `4242 4242 4242 4242` | aprovado | caminho feliz |
| `4000 0000 0000 0341` | vincula ao cliente, cobranças seguintes recusadas | renovação recusada |
| `4000 0000 0000 9995` | recusado por saldo insuficiente | tela de recusa |
| `4000 0027 6000 3184` | pede autenticação (3DS) | `invoice.payment_action_required` em assinatura |

Qualquer validade futura, qualquer CVC. Lista completa:
https://docs.stripe.com/testing e https://docs.stripe.com/billing/testing

## Test clocks (renovação sem esperar um mês)

Um test clock congela o tempo dos clientes ligados a ele; você avança e o Stripe
roda renovação, fim de teste e novas tentativas como se o tempo tivesse passado.
Só na sandbox.

- Crie o clock, crie o Customer **com** `test_clock`, assine, e avance (painel ou
  API). O tempo só anda para frente.
- Limites documentados: até 3 clientes por clock, 3 assinaturas por cliente; cada
  avanço anda no máximo dois intervalos de cobrança; clocks são apagados depois de
  30 dias.
- O webhook recebe os eventos de renovação normalmente: confira que o
  `invoice.paid` concede a franquia uma vez, que o cartão `0341` leva a `past_due`,
  e que o cancelamento no fim do período corta o acesso na data certa.
Docs: https://docs.stripe.com/billing/testing/test-clocks

## Indo para produção

Quem faz é uma pessoa; o agente prepara a lista com os valores do projeto.

- [ ] Produtos e preços de produção criados (ou copiados) com as mesmas
      `lookup_key`, ou variáveis de produção definidas para cada preço.
- [ ] Chave restrita de produção (`rk_live_`) só com as permissões necessárias, no
      cofre de segredos do host; chaves de teste fora do ambiente de produção.
- [ ] Endpoint de webhook de produção criado na URL de produção com exatamente os
      eventos tratados no código; o `whsec_` dele no ambiente de produção. Endpoint
      acessível sem login, sem redirecionamento e sem proteção de deploy.
- [ ] Portal do cliente configurado em produção (é separado do teste).
- [ ] Meios de pagamento ligados em produção (cartão; Pix/boleto se oferecer).
- [ ] Configuração de Billing: Smart Retries, e-mails de pagamento recusado e cartão
      vencendo, o que acontece depois da última tentativa.
- [ ] Descritor da fatura do cartão e dados públicos da empresa preenchidos.
- [ ] Primeira compra real com cartão real, reembolsada em seguida; conferir o
      livro-razão e o caminho do reembolso de ponta a ponta.
- [ ] Monitoramento: alerta de falha de webhook (entregas de evento no painel) e do
      número de divergências do job de reconciliação.
- [ ] Brasil: fluxo de NFS-e combinado com o contador (fora do Stripe).

## Revisão de segurança (antes de lançar)

- [ ] Assinatura conferida no corpo cru; 400 na falha; nenhuma flag que pula.
- [ ] Chave secreta e segredo do webhook só no ambiente do servidor; nada de
      segredo do Stripe em `NEXT_PUBLIC_`.
- [ ] Preço e quantidade de créditos decididos no servidor.
- [ ] Log do webhook com id e tipo do evento, não o payload (ele tem nome, e-mail,
      endereço).
- [ ] Criar sessão de checkout/portal exige login e tem rate limit.
- [ ] Só a rota do webhook isenta de CSRF.
