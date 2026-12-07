# Medindo antes e depois

"Economiza 40%" não quer dizer nada sem uma comparação que dê para repetir. Meça o mesmo tipo de tarefa antes e depois de uma mudança.

## O que cada ferramenta mostra (verificação em `notas-por-ferramenta.md`)

| Ferramenta | Onde olhar |
|---|---|
| Claude Code | `/usage` (apelidos `/cost`, `/stats`): tokens da sessão por modelo (entrada, saída, leitura e escrita de cache) e custo estimado; em planos de assinatura, divisão por origem e recomendações. `/context`: o que ocupa a janela agora. A linha de status pode mostrar o uso do contexto o tempo todo. Times: página de uso do Console, analytics, exportação OpenTelemetry. |
| Cursor, Gemini CLI, Codex CLI, outras | Não verificado neste pacote; procure na documentação da ferramenta uma tela de uso ou custo antes de planejar a medição. Se não houver, use a página de cobrança/uso do provedor, com uma tarefa por janela de tempo. |

## Método

1. **Escolha 2 ou 3 tarefas representativas** do trabalho real do projeto (um bug com teste falhando, uma funcionalidade pequena, uma refatoração). Escreva cada uma como prompt fixo.
2. **Linha de base**: rode cada tarefa numa sessão nova e anote da tela de uso: entrada, saída, leitura e escrita de cache, e número de turnos. Anote se a tarefa deu certo.
3. **Aplique uma mudança** (briefing, regras de ignorar/negar, comando de teste quieto, hook, política de subagente).
4. **Depois**: rode os mesmos prompts em sessões novas, mesmo modelo e esforço. Anote os mesmos números.
5. **Compare por tarefa**: tokens por tarefa bem-sucedida, turnos por tarefa. Mudança que baixa token mas faz a tarefa falhar ou exigir retrabalho é regressão.
6. **Repita** cada execução pelo menos duas vezes se os números ficarem próximos; execução de agente varia.

Se a auditoria partiu só de estimativas (transcrição sem números), a primeira linha de base medida substitui as estimativas; não compare medição com estimativa.

## Planilha

| Tarefa | Variante | Modelo / esforço | Turnos | Entrada | Saída | Leitura de cache | Escrita de cache | Deu certo? | Observações |
|---|---|---|---|---|---|---|---|---|---|
| corrigir-arredondamento-estorno | linha de base | | | | | | | | |
| corrigir-arredondamento-estorno | + briefing + testes quietos | | | | | | | | |

## Lendo os números com honestidade

- Leitura de cache é mais barata que entrada nova, mas não é de graça; informe separado.
- Não compare uma sessão que passou da validade do cache com uma que não passou.
- Número calculado localmente é estimativa; a página de cobrança é a fonte oficial.
- Uma mudança por vez, ou você não vai saber qual ajudou.
