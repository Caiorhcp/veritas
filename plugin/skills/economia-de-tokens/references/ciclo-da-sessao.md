# Ciclo da sessão: continuar, compactar ou começar do zero

Todo turno reenvia a conversa até ali (com cache, a parte cacheada sai mais barata, mas conta). Uma sessão que passeou por tarefas sem relação cobra esse histórico em cada pergunta nova, e os detalhes velhos disputam atenção com a tarefa atual.

## Decida em cada troca de tarefa

| Situação | Faça |
|---|---|
| A próxima tarefa continua o mesmo trabalho e precisa do que já está no contexto (arquivos recém-lidos, um teste que você está consertando) | **Continue** |
| Mesmo trabalho, mas o contexto está longo e cheio de exploração e log velhos | **Compacte** com instrução explícita do que manter ("mantenha as decisões, os arquivos alterados e as falhas abertas; descarte a saída de exploração"). Faça numa pausa natural, não no meio de um conserto |
| A próxima tarefa não tem relação com o contexto | **Sessão nova**. Nota de passagem só se algo desta sessão importar depois |
| A sessão foi por um caminho errado e o contexto está cheio dele | **Volte** para antes do desvio se a ferramenta permitir; senão, sessão nova com nota de passagem registrando o que foi descartado |
| Você vai se afastar por mais tempo que a validade do cache | Termine o passo e escreva a nota; a primeira mensagem depois de uma pausa longa reprocessa o contexto inteiro de qualquer jeito (conferido no Claude Code) |
| Pergunta rápida sobre o estado atual que não precisa ficar no histórico | Use pergunta lateral se a ferramenta tiver (Claude Code: `/btw`, que responde sobre a sessão atual) |
| Pergunta avulsa sem relação (um log de produção, outro serviço) | Sessão nova, ou um subagente que devolva resposta curta; não a sessão de trabalho |
| Passar para um modelo mais barato no resto do trabalho | Termine o passo, escreva a nota, siga numa sessão nova com o modelo novo |

Compactar não é de graça: resumir uma conversa longa já é um pedido grande (conferido no Claude Code). Se você não precisa de continuidade, sessão nova com uma nota curta sai mais barato.

## Nota de passagem

A nota de passagem deixa a próxima sessão começar de fatos em vez de redescobri-los. Grave num lugar que a próxima sessão vai ler (por exemplo `.agent/passagem.md`, fora do git, ou no card da tarefa), com `templates/PASSAGEM.md`.

Regras:

- **Fatos, não história.** "Arredondamento do estorno corrigido em `pedidos/services.py:88`; `test_estorno_parcial` verde" vale mais que o relato da tarde.
- **O que foi descartado, e por quê.** É o conhecimento mais caro de perder: sem ele a próxima sessão tenta os mesmos becos sem saída.
- **O próximo passo exato** e como conferir (o comando mirado).
- **Ponteiro, não colagem.** Cite arquivo e linhas; não cole código nem log.
- **Nada de segredo.**
- 15 a 40 linhas. Se passar disso, é documento do projeto ou atualização de briefing disfarçada; leve os fatos duráveis para o briefing.

## Começando a partir de uma nota

1. Leia o briefing (se não carregar sozinho) e depois a nota.
2. Confira o estado afirmado com uma checagem barata (rode o teste mirado citado na nota, ou `git status --short`).
3. Siga do "Próximo passo". Apague ou arquive a nota quando o trabalho dela entrar.
