# Auditoria da cobrança no Stripe — <produto> — <AAAA-MM-DD>

Código no commit `<sha>` · Versão de API do Stripe fixada: `<versão ou padrão da conta>` ·
Stack: <Next.js / NestJS / Django / Hono> · Modo revisado: só teste.

## Resumo

| Gravidade | Quantidade | Itens |
|---|---|---|
| P0 dinheiro ou acesso sem pagar / pagou e não recebeu | n | |
| P1 estado errado com reenvio, ordem, pagamento posterior | n | |
| P2 robustez e operação | n | |
| P3 higiene | n | |

## Invariantes

| # | Invariante | Veredito | Onde |
|---|---|---|---|
| 1 | O servidor escolhe o preço | vale / quebrada / não se aplica | `arquivo:linha` |
| 2 | Quem entrega é o webhook | | |
| 3 | Assinatura conferida no corpo cru | | |
| 4 | Idempotente duas vezes (id do evento + chave de negócio, mesma transação) | | |
| 5 | Independente de ordem (sincroniza o estado atual) | | |
| 6 | Acesso lido localmente, com reconciliação | | |
| 7 | Livro-razão de créditos com débito atômico | | |

## Achados

### C-01 [P0] <título>
- Onde: `<arquivo:linha>`
- O que acontece: <fato, com a sequência que dispara>
- Invariante: <n>
- Correção: <mudança; modelo ou seção da referência>
- Teste: <o teste que falha antes e passa depois> (`escrito, não rodado` se for o caso, com o comando)
- Situação: aberto / corrigido em `<commit>` (ou arquivos alterados, sem git)

## Reparo (estrago passado)

| Suspeita | Consulta usada | Quantidade | Ajuste proposto | Aprovado por |
|---|---|---|---|---|
| Concessão duplicada por sessão de checkout | | | | |
| Concessão sem sessão paga | | | | |
| Pagamentos com valor fora do catálogo | (exportação do painel/API do Stripe) | | | |

Ajustes só depois de aprovados, como lançamentos `adjustment` no livro-razão.

## Eventos

| Evento assinado (painel/CLI) | Tratamento | Chave de idempotência | OK? |
|---|---|---|---|

## Situação do checklist de testes

(De `templates/checklist-de-testes.md`.)

## Para uma pessoa fazer

- Variáveis de ambiente a definir (só os nomes): …
- Painel: eventos do endpoint de webhook, configuração do portal, meios de
  pagamento, configuração de novas tentativas do Billing.
- Decisões: carência em `past_due`, política de reembolso de crédito já gasto,
  proporcional no upgrade/downgrade.
