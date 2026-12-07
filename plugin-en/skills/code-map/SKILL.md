---
name: code-map
description: When to use the Graphify graph and when to use Ponytail before touching code. Use before a change in a large or unfamiliar project, for questions about architecture, data flow or impact ("what breaks if I touch this?"), when the repository has a graphify-out/ folder, and to decide how big a change should be.
metadata:
  escopo: geral
  stacks: [todas]
  upstream:
    - registry: interno
  versao_verificada: "1.0"
---

# Code map: Graphify and Ponytail in Veritas

Veritas installs two third-party plugins with it. Each has a role:

- **Graphify** ([Graphify Labs](https://github.com/Graphify-Labs/graphify), Apache-2.0) shows **where** to change: it builds a graph of the code and the documents and answers questions about structure.
- **Ponytail** ([Dietrich Gebert](https://github.com/DietrichGebert/ponytail), MIT) sets **how much** to change: the smallest change that solves it.
- The Veritas skills say **how** to write it: stack, layers and prohibitions.

The graph is a tool, not a toll. It comes in when it saves reading; on a one-off task it gets in the way.

## When to use the graph

| Situation | What to do |
|---|---|
| `graphify-out/graph.json` exists and the question is about structure (architecture, flow, dependencies, impact of a change) | Query the graph **first**: `/graphify query "<question>"`. Only then open the files it points to. |
| First contact with a large or unfamiliar project (hundreds of files, a legacy system, another team's code) | Build the graph of **the code only**, which spends no tokens: `/graphify .`. Before including docs, PDFs or images, ask the person: that part uses the model and costs time and tokens. |
| One-off task: "where is X", fix a button, rename a function | Normal search (grep, reading the file). Do not build a graph for this. |
| The graph exists but the code has changed a lot since | `/graphify . --update` (rebuilds only what changed) before trusting its answers. |

## Rules

- **Do not commit the graph by default.** `graphify-out/` goes in `.gitignore`, unless the team decides to share it.
- **A stale graph lies.** If the graph's answer contradicts the open code, the code wins; update the graph.
- **The graph points, the code confirms.** Read a file before changing it. An edge marked `INFERRED` or `AMBIGUOUS` is a clue, not a fact.
- **To keep it current without remembering:** Graphify installs a commit hook that rebuilds the graph for the changed files (see the `graphify` skill, hooks section). Offer it; do not install it without asking.

## The size of the change

Once the place is found, Ponytail decides the size: reuse what the project already has, the standard library before a new dependency, no abstraction nobody asked for. That does not suspend the prohibitions of the stack conventions or the `lgpd` skill: the minimum still has to be right.

## Origin

A Veritas 2.1 decision: Graphify and Ponytail come in as plugin dependencies, with their use guided by this skill instead of running before every task, because building the graph for every small request costs more than it saves.
