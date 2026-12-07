# Stripe: assinaturas e créditos

Skill para agentes de IA que constrói ou audita cobrança no Stripe com assinaturas
e/ou créditos avulsos. Destilada de uma integração que funciona e conferida em
docs.stripe.com (30/11/2026).

## O que você recebe

- Sete invariantes que mantêm dinheiro e acesso batendo, usadas para construir e
  para auditar: preço decidido no servidor, entrega pelo webhook, assinatura
  conferida no corpo cru, idempotência em dois níveis, sincronização independente
  de ordem, acesso lido localmente, livro-razão de créditos com débito atômico.
- Guia de webhooks: eventos para assinatura e pagamento avulso, snapshot ou thin,
  corpo cru em Next.js, NestJS, Django, Bun + Hono e Express.
- Modelos (TypeScript, PostgreSQL): rota de webhook, tratamento de eventos
  (créditos, assinatura, franquia, reembolso, contestação), server actions de
  Checkout e portal, módulo de créditos, schema, e testes que rodam num PostgreSQL
  em processo (PGlite), mais um teste de concorrência em PostgreSQL de verdade. Os
  modelos passam no type-check com `stripe@23` e os testes com PGlite passam.
- Ciclo de vida: upgrade e proporcional, cancelamento no fim do período, cobrança
  de inadimplentes, reembolso.
- Brasil: BRL, Pix (avulso e Pix Automático), limites do boleto, Stripe Tax fora do
  Brasil, NFS-e fora do Stripe.
- Modo de teste (Stripe CLI, cartões de teste, test clocks), checklist de ida para
  produção e modelo de relatório de auditoria.

## Instalação

Copie a pasta `veritas:stripe-assinaturas` para a pasta de skills do seu agente (no
Claude Code: `~/.claude/skills/` ou `.claude/skills/` no projeto).

## Exemplos de pedido

- "Audite nossa integração com o Stripe e salve os achados em docs/cobranca."
- "Adicione pacotes de créditos ao nosso app Next.js com Stripe Checkout."
- "O webhook diz 'No signatures found matching the expected signature'. Corrija."
- "Tem usuário recebendo crédito duas vezes. Descubra por quê."
- "Deixe o cliente passar do mensal para o anual e cancelar no fim do período."

## O que ela não faz

- Mexer em chave, webhook ou preço de produção: trabalha em modo de teste e deixa
  um checklist de produção para uma pessoa.
- Decidir preço, política de reembolso ou tratamento tributário.
- Emitir NFS-e; mostra onde ligar a emissão.

Licença MIT © 2026 Caio Gonçalves.
