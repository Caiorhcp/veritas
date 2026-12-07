# ADR-NNNN: <a decisão numa frase curta no imperativo>

- Status: proposto | aceito | substituído pelo ADR-NNNN
- Data: AAAA-MM-DD
- Quem decide: <nomes ou papéis>
- Afeta: código do app | camada nativa | build e release | contrato da API | ficha da loja

## Contexto

As forças por trás desta decisão agora: o requisito ou a restrição, e os números (fatia de
sessões offline, SDKs nativos exigidos, ritmo de release, tamanho do time, plataformas, prazo).
Só fatos, de duas a seis frases.

## Opções

| Opção | Custo de construir | Custo de operar | Custo de desfazer | Impacto nativo / loja | Risco principal |
| ----- | ------------------ | --------------- | ----------------- | --------------------- | --------------- |
| A: …  |                    |                 |                   |                       |                 |
| B: …  |                    |                 |                   |                       |                 |
| Não fazer nada |           |                 |                   |                       |                 |

"Impacto nativo / loja": muda o fingerprint (exige build novo), acrescenta permissão ou item
nos rótulos de privacidade, ou precisa de revisão da loja?

## Decisão

Escolhemos <opção> porque <os um ou dois motivos que decidiram>.

## Consequências

- Fica mais fácil:
- Fica mais difícil, e quem paga:
- Trabalho que decorre (código, config plugins, testes, fluxos Maestro, docs):
- Impacto no release (build novo antes de updates? textos de permissão novos? rótulos de privacidade?):

## Revisar quando

O sinal observável que reabre a decisão (ex.: "um SDK de fornecedor sem config plugin passa a
ser obrigatório", "mais de 20% das sessões começam offline", "o app web adota o Expo Router").
