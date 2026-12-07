# ADR-NNNN: <a decisão numa frase curta no imperativo>

- Status: proposta | aceita | substituída pelo ADR-NNNN
- Data: AAAA-MM-DD
- Quem decide: <nomes ou papéis>
- Afeta: web | api | shared | infra

## Contexto

O que força esta decisão agora: o requisito, a restrição, o número que mudou (clientes da API,
tenants, requisições por segundo, tamanho do time, prazo). Fatos, de duas a seis frases.

## Opções

| Opção | Custo de construir | Custo de operar | Custo de desfazer | Risco principal |
| ----- | ------------------ | --------------- | ----------------- | --------------- |
| A: …  |                    |                 |                   |                 |
| B: …  |                    |                 |                   |                 |
| Não fazer nada |           |                 |                   |                 |

## Decisão

Escolhemos <opção> porque <o motivo ou os dois motivos que decidiram>.

## Consequências

- Fica mais fácil:
- Fica mais difícil, e quem paga:
- Trabalho que decorre (código, docs, monitoramento, testes):
- Impacto no contrato (`packages/shared`, OpenAPI, client da SPA):

## Rever quando

O sinal observável que reabre a decisão (ex.: "um cliente mobile foi aprovado", "p95 de
GET /projects acima de 500 ms por uma semana", "um terceiro time começa a commitar na API").
