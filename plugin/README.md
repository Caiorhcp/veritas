# Veritas

O essencial de engenharia para agentes de código, em forma de skills, em
português e grátis. O Claude carrega cada uma sozinho quando o assunto aparece:
mexeu em dado pessoal, entra a de LGPD; projeto legado, entra a de projeto
existente.

A ideia é simples: o agente para de escolher entre cinco jeitos defensáveis de
fazer a mesma coisa e usa o que foi decidido — camadas, libs, proibições e
como testar.

Vem tudo junto e grátis: as convenções por stack (Next.js, Vite, NestJS,
Django, React Native, Python, Bun + Hono) e de design, os blueprints que montam
um projeto inteiro e os módulos de especialista (auditoria LGPD, Stripe, SEO
local, economia de tokens). Existe também a versão em inglês, o plugin
`veritas-en`.

Guia de uso: [`docs/COMO-USAR.md`](docs/COMO-USAR.md).

## Skills

### As skills

| Skill | Escopo | Conferida contra |
|---|---|---|
| `principios` | geral | autoral |
| `mapa-do-codigo` | geral | Graphify 0.9.106 · Ponytail 5.3 |
| `projeto-existente` | geral | autoral |
| `lgpd` | geral | Lei 13.709/2018 e Res. CD/ANPD 15/2024 |
| `docs-oficiais` | geral | Firecrawl CLI 1.24.4 |
| `convencoes` | stack e design | autoral |
| `nextjs-blueprint` | blueprint | autoral, starter testado |
| `vite-api-blueprint` | blueprint | autoral, starter testado |
| `django-blueprint` | blueprint | autoral, starter testado |
| `react-native-blueprint` | blueprint | autoral, starter testado |
| `lgpd-auditoria` | especialista | Lei 13.709/2018 |
| `stripe-assinaturas` | especialista | autoral |
| `seo-local` | especialista | autoral |
| `economia-de-tokens` | especialista | autoral |
| `clickup` | processo | autoral |
| `executar-tasks` | processo, **só por `/`** | autoral |
| `ajuda` | geral, **só por `/`** | autoral |
| `atualizar` | geral, **só por `/`** | autoral |
| `buscar-skills` | geral, **só por `/`** | autoral |
| `ambiente` | geral, **só por `/`** | autoral |

"Conferida contra" é a versão da documentação oficial com que a skill foi
revisada (campo `metadata.versao_verificada` no `SKILL.md`). "Autoral" é
convenção própria, sem lib de referência.

### Como entram

As skills marcadas **só por `/`** rodam quando você chama (`/veritas:ajuda`,
`/veritas:atualizar` etc.). As demais entram sozinhas pela `description`.
`/veritas:ajuda` mostra o menu completo.

## Instalar

### Claude Code

```
/plugin marketplace add Caiorhcp/veritas
/plugin install veritas@veritas
```

Em inglês: `/plugin install veritas-en@veritas`.

Junto com o Veritas vêm, sempre do repositório de cada autor e sem cópia aqui:

- [Ponytail](https://github.com/DietrichGebert/ponytail), de Dietrich Gebert (MIT): a menor mudança que resolve.
- [Graphify](https://github.com/Graphify-Labs/graphify), da Graphify Labs (Apache-2.0): grafo do código. A skill oficial vem empacotada sem alterações em `plugins/graphify/`, porque o Graphify não publica plugin.
- [Taste](https://github.com/Leonxlnx/taste-skill), de Leonxlnx (MIT): direção de arte de página pública.
- [Skills do Matt Pocock](https://github.com/mattpocock/skills) (MIT): grill, TDD, triage, spec, tickets, debug, revisão.
- [Skills da Vercel](https://github.com/vercel-labs/agent-skills) (MIT): React, Next.js, React Native, deploy e diretrizes de interface.

Quando usar o Graphify e o Ponytail: skill `mapa-do-codigo`. Quando usar as da
Vercel e o Taste: skill `convencoes`, arquivo `atomic-design/skills-de-fora.md`.

Reinicie o Claude Code. Para atualizar:

```bash
claude plugin marketplace update veritas
claude plugin update veritas@veritas
```

### Claude (web, desktop e Cowork)

Em **Customize > Plugins > Add > Add marketplace**, cole `Caiorhcp/veritas` e
instale o `veritas` (ou o `veritas-en`). Sem marketplace: baixe o `veritas.plugin`
da [última release](https://github.com/Caiorhcp/veritas/releases/latest) e use
**Add > Upload plugin**.

## Contribuir

PRs em [github.com/Caiorhcp/veritas](https://github.com/Caiorhcp/veritas). É
markdown: não precisa saber programar.

- **Skill nova:** copie `docs/modelo-de-skill/` para `skills/<nome>/` e
  preencha. Frontmatter com `name` e `description`; o resto dentro de
  `metadata`. A `description` diz **quando** usar, com os termos que um dev
  usaria — é ela que faz a skill ser escolhida.
- **Alteração:** procure antes onde a regra já mora (`grep -rln "<termo>" skills/`)
  e mude ali. Skill nova é raro; corrigir regra existente é o caso comum.
- **O eixo é stack, não projeto.** Convenção que vale só para um projeto vai no
  `CLAUDE.md` daquele repositório.
- **Política de token:** no `SKILL.md` vai o que se consulta o tempo todo
  (proibições, stack, núcleo); o detalhe vai para arquivos de apoio ao lado,
  que carregam sob demanda. `SKILL.md` com 20 KB ou mais reprova no teste.
- **Registre a origem** no fim da skill: de onde a regra veio e quando.

Antes de abrir o PR, na pasta `plugin/`:

```bash
uv run pytest
uv run python tools/validate_skills.py skills
```

O CI roda os mesmos testes, o validador oficial do Claude Code
(`claude plugin validate`) e as regras Semgrep da skill `lgpd`.

Ferramentas recomendadas ao redor do Veritas (ponytail, Headroom,
lgpd-skills) estão em [`docs/FERRAMENTAS.md`](docs/FERRAMENTAS.md).

## Inspiração

Os guias de design da skill `convencoes` foram inspirados pelas skills de
design do [Taste Skill](https://github.com/Leonxlnx/taste-skill) (Leonxlnx,
MIT) e pela `web-design-guidelines`, da Vercel
([vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)),
sem cópia de frase, lista ou estrutura.

## Licença

[MIT](../LICENSE) — Caio Gonçalves.
