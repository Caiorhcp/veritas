# O briefing do projeto

Briefing é um arquivo curto e atual que responde às perguntas que toda sessão responderia abrindo arquivos: o que é isto, onde fica X, como rodo Y, o que vai me morder. Uma leitura do briefing substitui uma dúzia de leituras exploratórias.

## Onde ele mora

- Se a ferramenta carrega sozinha um arquivo de instruções do projeto (`CLAUDE.md` no Claude Code, `AGENTS.md` nas que o leem, regras do Cursor), deixe o briefing **curto** dentro dele, ou guarde em `BRIEFING.md` e aponte com uma linha. No Claude Code, `@BRIEFING.md` dentro do `CLAUDE.md` importa o arquivo em toda sessão (conferido, veja `notas-por-ferramenta.md`); citar sem `@` deixa a leitura para quando precisar.
- Escolha pelo tamanho: até ~60 linhas, importe; maior, deixe sob demanda e importe só "Comandos" e "Armadilhas".

## O que entra (e o que fica de fora)

| Entra | Fica de fora |
|---|---|
| Um parágrafo: propósito e usuários | Texto de marketing, histórico |
| Stack com as versões que mudam comportamento ("Next.js 15: `params` é Promise") | Toda dependência |
| Mapa: as 5 a 15 pastas ou arquivos que importam e o que cada um guarda | A árvore inteira (o ambiente já mostra) |
| Comandos: dev, um teste, todos os testes, lint, tipos, build, com as flags quietas que funcionam aqui | Comando que ninguém roda |
| Dados: onde ficam models e schemas, como rodam as migrations | Despejo de schema tabela por tabela |
| Convenções que o código não mostra (nomes, onde mora a regra de negócio, o que não tocar) | Regra que o linter já garante |
| Armadilhas: o que já custou tempo a uma sessão ("teste precisa de `TZ=UTC`", "`/api/legado` ainda é chamada pelo app") | Bug já resolvido |
| Ponteiros para documentos longos, cada um com quando ler | O conteúdo desses documentos |
| Data da última revisão | Segredo, token, credencial, dado pessoal |

Alvo: 40 a 120 linhas. Cada linha precisa responder a uma pergunta que uma sessão futura gastaria chamadas de ferramenta para responder.

## Mantendo atual

- Se a tarefa muda algo que o briefing afirma (comando, pasta, convenção), atualize aquela linha na mesma mudança.
- Se a sessão gastou mais que algumas chamadas para descobrir um fato, ponha o fato em "Armadilhas" ou "Mapa".
- Linha que deixou de ser verdade: apague; não anote em cima.
- Data de revisão no fim. Se for anterior à última mudança estrutural (app novo, pacote novo, upgrade de framework), confira primeiro "Mapa" e "Comandos".

## Escrevendo pela primeira vez

1. Leia os manifestos (`package.json`, `pyproject.toml`, `manage.py`, `README`), a listagem da raiz e a configuração de CI: dão comandos e estrutura a preço baixo.
2. Faça à pessoa as três perguntas que o código não responde: o que nunca pode quebrar, o que é legado, o que está para mudar.
3. Preencha `templates/BRIEFING.md`. Confirme cada comando rodando uma vez (enxugado). O que não deu para rodar fica marcado "não verificado".
4. Mostre à pessoa; ela corrige os fatos, você mantém curto.
