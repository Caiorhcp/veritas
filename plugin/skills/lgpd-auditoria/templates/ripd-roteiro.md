# RIPD (Relatório de Impacto à Proteção de Dados Pessoais) — rascunho

> Rascunho feito a partir do código por um agente de IA. O RIPD, os juízos de
> risco e a conclusão são do controlador; envolva o encarregado e o jurídico.
> Conteúdo mínimo pelo art. 38, parágrafo único: descrição dos tipos de dados,
> metodologia de coleta e de garantia da segurança, e análise do controlador
> sobre medidas, salvaguardas e mitigação de risco. Perguntas e respostas da ANPD:
> ver `references/fontes-legais.md`.

## 1. Identificação
- Controlador, encarregado, operadores envolvidos.
- Operação(ões) de tratamento coberta(s): <nome, ex.: "anotações clínicas com resumo por IA">.
- Data, versão, quem elaborou, quem aprovou.

## 2. Por que um RIPD
Critérios achados no código: <dado sensível | criança/adolescente | larga escala |
perfilamento ou decisão automatizada | tecnologia nova (IA) | monitoramento | dados
cruzados de várias fontes>.

## 3. Descrição do tratamento
- Tipos e classes de dados (do mapa, com referência a tabela/campo).
- Titulares: quem e quantos (ordem de grandeza).
- Coleta: canais e formulários (`arquivo:linha`).
- Fluxo: diagrama ou lista coleta → armazenamento → uso → compartilhamento → eliminação.
- Terceiros e países (da tabela de transferência).
- Retenção por tipo de dado.

## 4. Necessidade e proporcionalidade
- Finalidade de cada dado e a base legal sugerida.
- Dados que podem sair, ser agregados ou pseudonimizados.
- Como os titulares são informados e como exercem direitos (fluxos do art. 18).

## 5. Medidas de segurança (metodologia)
- Controle de acesso, criptografia em repouso e em trânsito, log/trilha, backup,
  separação de ambientes, gestão de chaves, práticas de desenvolvimento seguro.
- Evidência: arquivos de configuração, trechos de código.

## 6. Riscos aos titulares
| Risco | Origem no tratamento | Probabilidade | Impacto | Controle existente | Residual |
|---|---|---|---|---|---|
| Acesso indevido a anotações clínicas | exportação do admin | (controlador) | (controlador) | checagem de papel | |

## 7. Medidas e plano de ação
| Medida | Risco tratado | Responsável | Prazo |
|---|---|---|---|

## 8. Conclusão e aprovação
Conclusão do controlador; parecer do encarregado; data de revisão (rever após
mudança relevante no tratamento).
