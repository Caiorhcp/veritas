# Veritas

Engenharia para agentes de código, grátis e de código aberto (MIT), em português e
em inglês. O assistente de IA lê antes de escrever código: princípios, LGPD, projeto
existente, mapa do código, doc oficial, convenções por stack e de design, blueprints
que montam um projeto inteiro (Next.js, Vite + API, Django, React Native) e módulos de
especialista (auditoria LGPD, Stripe, SEO local, economia de tokens).

Desde a 4.0 não existe mais Veritas Pro: tudo o que era pago está aqui.

Este repositório tem cinco partes:

| Pasta | O que é |
|---|---|
| [`plugin/`](plugin) | O plugin `veritas` (português) para Claude Code, Claude e Cowork: as 20 skills e os comandos `/veritas:ajuda`, `atualizar`, `ambiente`, `buscar-skills` e `executar-tasks`. |
| [`plugin-en/`](plugin-en) | O plugin `veritas-en`: as mesmas 20 skills em inglês (`/veritas-en:help` etc.). |
| [`cli/`](cli) | `create-veritas`: cria um projeto Vite ou Next.js que já funciona com as convenções dentro, em `.veritas/`, ou adiciona as convenções a um projeto existente. |
| [`extension/`](extension) | A extensão para VS Code, Cursor, Windsurf e afins: aplica as convenções no formato de cada assistente de IA, painel de convenções, projeto novo e o grafo do Graphify. Download: [veritasdev.vercel.app/pt/extensao](https://veritasdev.vercel.app/pt/extensao). |
| [`site/`](site) | O site com a documentação, em português, inglês e espanhol. |

## Usar

No Claude Code:

```
/plugin marketplace add Caiorhcp/veritas
/plugin install veritas@veritas        # ou veritas-en@veritas, em inglês
```

No Claude (web, desktop e Cowork): **Customize > Plugins > Add > Add marketplace**,
cole `Caiorhcp/veritas` e instale o `veritas` ou o `veritas-en`.

Instalar o Veritas instala junto, sempre do repositório de cada autor:

| Plugin | Autor, licença | Para quê |
|---|---|---|
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Dietrich Gebert, MIT | a menor mudança que resolve, menos tokens |
| [Graphify](https://github.com/Graphify-Labs/graphify) | Graphify Labs, Apache-2.0 | grafo do código e dos documentos |
| [Taste](https://github.com/Leonxlnx/taste-skill) | Leonxlnx, MIT | direção de arte de página pública |
| [mattpocock-skills](https://github.com/mattpocock/skills) | Matt Pocock, MIT | grill, TDD, triage, spec, tickets, debug, revisão |
| [vercel-agent-skills](https://github.com/vercel-labs/agent-skills) | Vercel, MIT | React e Next.js, React Native, deploy, diretrizes de interface |

O Graphify precisa de Python 3 no computador; na primeira vez, a própria skill instala
o pacote `graphifyy` com o pip. O resto do Veritas não depende de Python. A CLI
precisa de Node.js.

Num projeto novo ou existente:

```bash
npm create veritas@latest meu-app -- --stack vite   # ou nextjs
npx create-veritas init                              # num projeto que já existe
```

Toda pergunta da CLI também tem uma flag. Num terminal sem ninguém do outro lado (CI,
agente, script), a resposta que falta é erro: nada é escolhido em silêncio.

## O que ficou de fora, e por quê

O Veritas consolida em vez de empilhar. Duas skills que fazem a mesma coisa disputam o
mesmo pedido, e o agente escolhe a errada. Ficaram de fora:

- **Superpowers** (obra/superpowers): cobre o mesmo que as skills do Matt Pocock
  (TDD, debug, planos, revisão) e instala um hook que manda usar skill antes de
  qualquer resposta. Quem quiser, instala do original.
- **As variantes antigas do Taste** (`minimalist-ui`, `gpt-taste`, v1...) e as de
  geração de imagem: o próprio autor as tirou do repositório principal.
- **`full-output-enforcement`**: removida pelo autor, e contradiz o Ponytail.
- **`vercel-cli-with-tokens`** e **`writing-guidelines`** da Vercel: a primeira repete
  o `deploy-to-vercel`, a segunda é o manual de redação da documentação da Vercel.

Sobreposição que continua, de propósito: o `code-review` do Matt Pocock revisa contra
o padrão do repositório e a spec; o `ponytail-review` revisa se cada linha precisa
existir. Chame o que quer pelo nome.

## Contribuir

Achou uma regra errada ou faltando? Abra uma issue ou um PR. Cada skill existe nas
duas línguas, em `plugin/skills/<nome>/` e `plugin-en/skills/<name>/`: a mudança vai
nas duas. Rode `uv run pytest` dentro de `plugin/` antes de enviar. A CLI tem
`npm test` em `cli/`, e a extensão, em `extension/`.

## English

Veritas is a free, open-source (MIT) set of engineering skills for coding agents, in
Portuguese (`veritas`) and English (`veritas-en`): principles, LGPD privacy, existing
projects, code map, official docs, stack and design conventions, whole-project
blueprints (Next.js, Vite + API, Django, React Native) and specialist modules (LGPD
audit, Stripe, local SEO, token economy). Since 4.0 there is no Veritas Pro anymore:
everything that was paid is here.

```
/plugin marketplace add Caiorhcp/veritas
/plugin install veritas-en@veritas
```

On Claude (web, desktop and Cowork): **Customize > Plugins > Add > Add marketplace**,
paste `Caiorhcp/veritas` and install `veritas-en`. It also installs Ponytail,
Graphify, Taste, Matt Pocock's skills and Vercel's skills, each from its author's
repository. Details: [`plugin-en/README.md`](plugin-en/README.md).

## Créditos

O Veritas distribui pelo seu marketplace o [Ponytail](https://github.com/DietrichGebert/ponytail),
de [Dietrich Gebert](https://github.com/DietrichGebert) (MIT); o
[Taste](https://github.com/Leonxlnx/taste-skill), de Leonxlnx (MIT); as
[skills do Matt Pocock](https://github.com/mattpocock/skills) (MIT); e as
[skills da Vercel](https://github.com/vercel-labs/agent-skills) (MIT). Todos são
instalados direto do repositório de cada autor, sem cópia aqui, e o crédito por eles é
de quem os fez.

O Veritas também distribui o [Graphify](https://github.com/Graphify-Labs/graphify), da
[Graphify Labs](https://github.com/Graphify-Labs), sob licença Apache-2.0. Como o
Graphify não publica um plugin para o Claude Code, a skill oficial é copiada sem
alterações de uma versão marcada (`tools/sync-graphify.mjs`), com o `LICENSE` e o
`NOTICE` originais em `plugins/graphify/`. Todo o crédito pelo Graphify é deles.

Os guias de design da skill `convencoes` foram inspirados pelas skills de design do
Taste e pela `web-design-guidelines`, da Vercel. Nada foi copiado delas; o crédito pela
inspiração é dos autores.

A ideia de escrever as convenções dentro do projeto, e de que nenhuma resposta é
decidida em silêncio, vem do [Prumo](https://prumo.stjosephworks.org), da St. Joseph
Works (MIT).

Licença [MIT](LICENSE) © 2026 Caio Gonçalves.
