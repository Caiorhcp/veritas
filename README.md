# Veritas

O essencial de engenharia para agentes de código, em português e grátis: princípios, LGPD, projeto existente, mapa do código e doc oficial, com Ponytail e Graphify juntos. O assistente de IA lê antes de escrever código.

As convenções por stack e de design, os blueprints de produção e os módulos de especialista estão no **[Veritas Pro](https://www.agensi.io/skills/veritas-pro-ship-production-apps-with-your-ai-agent)** (US$ 5, pagamento único).

Este repositório tem quatro partes:

| Pasta | O que é |
|---|---|
| [`plugin/`](plugin) | O plugin para Claude Code e Cowork: as skills essenciais (princípios, mapa do código, projeto existente, LGPD, docs oficiais, ClickUp) e os comandos `/veritas:ajuda`, `atualizar`, `ambiente`, `buscar-skills` e `executar-tasks`. |
| [`cli/`](cli) | `create-veritas`: cria um projeto Vite ou Next.js que já funciona com as convenções essenciais dentro, em `.veritas/`, ou adiciona as convenções a um projeto existente. |
| [`extension/`](extension) | A extensão para VS Code, Cursor, Windsurf e afins: aplica as convenções no formato de cada assistente de IA, painel de convenções, projeto novo e o grafo do Graphify. Download e instalação manual: [veritasdev.vercel.app/pt/extensao](https://veritasdev.vercel.app/pt/extensao). |
| [`site/`](site) | O site com a documentação, em português, inglês e espanhol. |

## Usar

No Claude Code:

```
/plugin marketplace add Caiorhcp/veritas
/plugin install veritas@veritas
```

Instalar o Veritas instala junto dois plugins de terceiros:

- [Ponytail](https://github.com/DietrichGebert/ponytail) (MIT, de Dietrich Gebert): o agente escolhe a menor mudança que resolve e gasta menos tokens.
- [Graphify](https://github.com/Graphify-Labs/graphify) (Apache-2.0, da Graphify Labs): monta um grafo do código e dos documentos para consultar antes de mexer em projeto grande. A skill oficial vem empacotada sem alterações em `plugins/graphify/`.

O Graphify precisa de Python 3 no computador; na primeira vez, a própria skill instala o pacote `graphifyy` com o pip. O resto do Veritas não depende de Python. A CLI precisa de Node.js.

A skill `mapa-do-codigo` do Veritas diz quando usar cada um. Para comprimir o contexto, a skill `/veritas:ambiente` instala e configura o [Headroom](https://pypi.org/project/headroom-ai/).

Num projeto novo ou existente:

```bash
npm create veritas@latest meu-app -- --stack vite   # ou nextjs
npx create-veritas init                              # num projeto que já existe
```

Toda pergunta da CLI também tem uma flag. Num terminal sem ninguém do outro lado (CI, agente, script), a resposta que falta é erro: nada é escolhido em silêncio.

## Contribuir

Achou uma regra errada ou faltando? Abra uma issue ou um PR. As skills ficam em `plugin/skills/<nome>/SKILL.md`; rode `uv run pytest` dentro de `plugin/` antes de enviar. A CLI tem `npm test` em `cli/`.

## English

Veritas is a free set of essential engineering skills (written in Portuguese) that live inside your project so any AI coding assistant reads them before writing code. Stack and design conventions, production blueprints and specialist modules are in [Veritas Pro](https://www.agensi.io/skills/veritas-pro-ship-production-apps-with-your-ai-agent) (US$ 5, one-time). It ships as a Claude Code plugin and as a CLI (`npm create veritas@latest`). Docs: see `site/`.

## Créditos

O Veritas recomenda e distribui pelo seu marketplace o [Ponytail](https://github.com/DietrichGebert/ponytail), de [Dietrich Gebert](https://github.com/DietrichGebert), sob licença MIT. O Veritas diz o que usar e onde cada coisa mora; o Ponytail diz quanto escrever, com a menor mudança que resolve e menos tokens gastos. O plugin é instalado direto do repositório do autor, sem cópia aqui, e todo o crédito por ele é do Dietrich.

O Veritas também distribui o [Graphify](https://github.com/Graphify-Labs/graphify), da [Graphify Labs](https://github.com/Graphify-Labs), sob licença Apache-2.0. Como o Graphify não publica um plugin para o Claude Code, a skill oficial é copiada sem alterações de uma versão marcada (`tools/sync-graphify.mjs`), com o `LICENSE` e o `NOTICE` originais em `plugins/graphify/`. Todo o crédito pelo Graphify é deles.

O módulo de design do Veritas Pro foi inspirado pelas skills de design do [Taste Skill](https://github.com/Leonxlnx/taste-skill), de Leonxlnx (MIT), e pela `web-design-guidelines`, da [Vercel](https://github.com/vercel-labs/agent-skills). Nada foi copiado delas; o crédito pela inspiração é dos autores.

A ideia de escrever as convenções dentro do projeto, e de que nenhuma resposta é decidida em silêncio, vem do [Prumo](https://prumo.stjosephworks.org), da St. Joseph Works (MIT).

Licença [MIT](LICENSE) © 2026 Caio Gonçalves.
