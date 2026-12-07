# Auditoria de privacidade (LGPD) — <produto> — <AAAA-MM-DD>

> **Não é parecer jurídico.** Relatório produzido por um agente de IA a partir do
> código e da configuração. Cita a Lei 13.709/2018 e regulamentos da ANPD para
> apontar as regras aplicáveis; toda base legal, prazo de guarda e mecanismo de
> transferência é sugestão para revisão do jurídico ou do encarregado (DPO) do
> controlador. Retrata o código no commit `<sha>`.

## 1. Contexto

- Controlador: <quem> · Papel do time dono deste código: <controlador / operador>
- Escopo: <repositórios, serviços, caminhos> · Fora do escopo: <o quê e por quê>
- Stacks: <Django / NestJS + Prisma / Next.js / …>
- Fontes conferidas em: <data> (links no anexo)

## 2. Resumo

| Gravidade | Quantidade | Principais |
|---|---|---|
| Crítica | n | A-01 … |
| Alta | n | |
| Média | n | |
| Baixa | n | |

Três frases: o maior risco, o que já está bom, o que fazer primeiro.

## 3. Mapa de dados

Mapa completo: [`mapa-de-dados.md`](mapa-de-dados.md). Totais: <n> dados,
<n> sensíveis, <n> terceiros, <n> fora do Brasil.

## 4. Achados

(Um bloco por achado, do mais grave ao mais leve.)

### A-01 [Crítica] <título>
- Onde: `<arquivo:linha>`
- O que o código faz: <fato>
- Por que importa: <artigo / regulamento>
- Correção: <mudança concreta; código ou seção da referência>
- Depende do controlador: <sim/não — o quê>
- Situação: aberto / corrigido em `<commit>` (ou arquivos alterados, sem git)

## 5. Direitos do titular

| Direito | Situação | Onde / correção |
|---|---|---|
| Confirmação e acesso (art. 18, I–II; art. 19) | | |
| Correção (III) | | |
| Anonimização/bloqueio/eliminação (IV, VI) | | |
| Portabilidade (V) | | |
| Informação sobre compartilhamento (VII) | | |
| Informação e revogação do consentimento (VIII, IX) | | |
| Revisão de decisão automatizada (art. 20) | | |

## 6. Retenção

(Tabela de `retencao-e-eliminacao.md`.)

## 7. Terceiros e transferência internacional

(Tabela de `terceiros-e-transferencia.md`.)

## 8. Prontidão para incidente

(Tabela de `resposta-a-incidente.md`, com as lacunas.)

## 9. RIPD

Recomendado: sim/não, porque <critérios achados>. Rascunho: <caminho>.

## 10. Perguntas ao controlador

1. …

## 11. Plano

| Ordem | Item | Achados | Esforço | Responsável |
|---|---|---|---|---|
| 1 | Estancar o vazamento | A-01 | P | |

## Anexo: fontes

Links de `references/fontes-legais.md`, com a data da conferência.
