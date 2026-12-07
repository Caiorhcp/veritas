# ADR-NNNN: <a decisão, numa frase curta no imperativo>

- Status: proposto | aceito | substituído pelo ADR-NNNN
- Data: AAAA-MM-DD
- Quem decide: <nomes ou papéis>
- Afeta: models | services | templates | api | tasks | settings | infra

## Contexto

Por que isto precisa ser decidido agora: o requisito, a restrição, o número que mudou
(usuários, tenants, requisições por minuto, linhas da maior tabela, jobs por dia, tamanho do
time, prazo). De duas a seis frases de fatos.

## Opções

| Opção | Custo de construir | Custo de operar | Custo de desfazer | Risco principal |
| ----- | ------------------ | --------------- | ----------------- | --------------- |
| A: …  |                    |                 |                   |                 |
| B: …  |                    |                 |                   |                 |
| Não fazer nada |           |                 |                   |                 |

## Decisão

Escolhemos <opção> porque <o motivo, ou os dois motivos, que decidiram>.

## Consequências

- Fica mais fácil daqui em diante:
- Fica mais difícil daqui em diante, e quem paga:
- Trabalho decorrente (código, migrations, settings, docs, monitoramento, testes):
- Impacto nos dados (mudança de schema, preenchimentos, dado pessoal, backups):

## Rever quando

O sinal observável que reabre a questão (por exemplo "um app mobile for aprovado", "atraso
da fila acima de cinco minutos por uma semana", "mais de 500 tenants", "a tabela de jobs for
a maior carga de escrita no Postgres").
