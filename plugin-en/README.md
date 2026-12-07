# Veritas (English)

Engineering for coding agents, as skills, free and open source (MIT). Claude loads
each one by itself when the subject comes up: touch personal data and the LGPD skill
comes in; a legacy project and the existing-project skill comes in.

The idea is simple: the agent stops choosing between five defensible ways of doing the
same thing and uses what was decided — layers, libraries, prohibitions and how to
test.

Everything comes together: the stack conventions (Next.js, Vite, NestJS, Django, React
Native, Python, Bun + Hono) and design rules, the blueprints that build a whole
project, and the specialist modules (LGPD audit, Stripe, local SEO, token economy).
This is the English version; the Portuguese one is the `veritas` plugin, from the same
marketplace.

## Skills

### The skills

| Skill | Scope | Checked against |
|---|---|---|
| `principles` | general | original |
| `code-map` | general | Graphify 0.9.106 · Ponytail 5.3 |
| `existing-project` | general | original |
| `lgpd` | general | Lei 13.709/2018 and ANPD Res. 15/2024 |
| `official-docs` | general | Firecrawl CLI 1.24.4 |
| `conventions` | stack and design | original |
| `nextjs-blueprint` | blueprint | original, tested starter |
| `vite-api-blueprint` | blueprint | original, tested starter |
| `django-blueprint` | blueprint | original, tested starter |
| `react-native-blueprint` | blueprint | original, tested starter |
| `lgpd-audit` | specialist | Lei 13.709/2018 |
| `stripe-subscriptions` | specialist | original |
| `local-seo` | specialist | original |
| `token-economy` | specialist | original |
| `clickup` | process | original |
| `run-tasks` | process, **only by `/`** | original |
| `help` | general, **only by `/`** | original |
| `update` | general, **only by `/`** | original |
| `find-skills` | general, **only by `/`** | original |
| `environment` | general, **only by `/`** | original |

"Checked against" is the version of the official documentation the skill was reviewed
with (the `metadata.versao_verificada` field in `SKILL.md`). "Original" is the house's
own convention, with no reference library.

### How they come in

Skills marked **only by `/`** run when you call them (`/veritas-en:help`,
`/veritas-en:update` etc.). The others come in by themselves through their
`description`. `/veritas-en:help` shows the full menu.

## Install

### Claude Code

```
/plugin marketplace add Caiorhcp/veritas
/plugin install veritas-en@veritas
```

Along with Veritas come, always from each author's repository and with no copy here:

- [Ponytail](https://github.com/DietrichGebert/ponytail), by Dietrich Gebert (MIT): the smallest change that solves it.
- [Graphify](https://github.com/Graphify-Labs/graphify), by Graphify Labs (Apache-2.0): a graph of the code. Its official skill is packaged unchanged in `plugins/graphify/`, because Graphify does not publish a plugin.
- [Taste](https://github.com/Leonxlnx/taste-skill), by Leonxlnx (MIT): art direction for public pages.
- [Matt Pocock's skills](https://github.com/mattpocock/skills) (MIT): grill, TDD, triage, spec, tickets, debugging, review.
- [Vercel's skills](https://github.com/vercel-labs/agent-skills) (MIT): React, Next.js, React Native, deploy and interface guidelines.

When to use Graphify and Ponytail: the `code-map` skill. When to use Vercel's skills
and Taste: the `conventions` skill, file `atomic-design/outside-skills.md`.

Restart Claude Code. To update:

```bash
claude plugin marketplace update veritas
claude plugin update veritas-en@veritas
```

### Claude (web, desktop and Cowork)

In **Customize > Plugins > Add > Add marketplace**, paste `Caiorhcp/veritas` and
install `veritas-en`. Without the marketplace: download `veritas-en.plugin` from the
[latest release](https://github.com/Caiorhcp/veritas/releases/latest) and use
**Add > Upload plugin**.

## Contributing

PRs at [github.com/Caiorhcp/veritas](https://github.com/Caiorhcp/veritas). It is
markdown: no programming needed. Every skill exists in both languages — `plugin/skills/`
(Portuguese) and `plugin-en/skills/` (English) — and a change goes into both.

Before opening the PR, in the `plugin/` folder:

```bash
uv run pytest
uv run python tools/validate_skills.py skills
uv run python tools/validate_skills.py ../plugin-en/skills
```

## License

[MIT](../LICENSE) — Caio Gonçalves.
