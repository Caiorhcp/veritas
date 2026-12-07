---
name: existing-project
description: Decides whether the Veritas conventions apply to a repository that already exists or whether its own architecture rules. Use before the first code change in a legacy system, a client's system or one built by another team, when the code diverges from the stack conventions, or in a task to refactor, migrate or remodel into a new version.
metadata:
  escopo: geral
  stacks: [todas]
  upstream:
    - registry: interno
  versao_verificada: "1.0"
---

# Existing project: keep or remodel

The Veritas stack conventions describe how the house builds **new code**.
A lot of the work happens in systems that already exist: legacy, a client's, or
built by another team, where the architecture is theirs and does not change.
This skill decides which of the two applies **before the first line changes**.

## The two modes

**Keep** — the default. The project's architecture rules.

- Follow the structure, layers, libraries, names and style already there,
  even when they contradict a Veritas stack convention.
- Nothing new outside what already exists: layer, folder, pattern, dependency,
  lint or test tool.
- Change only what the task asks for. No refactoring "on the way", no moving
  files, no renaming what works.
- The task does not fit the existing architecture: **stop and ask.** Do not
  improvise a parallel structure.

**Remodel** — only when the task is explicitly that: rewrite, migrate or build
a new version of the system. Then the Veritas conventions apply in full, and the
stack conventions are the rule again.

## How to decide

1. **The project's `CLAUDE.md` declares the mode** (a "Veritas: keep mode" or
   "remodel mode" section): follow it, without asking.
2. **The task is a remodel**, said in those words in the request or the card
   ("migrate to", "rewrite", "new version", "remodel"): remodel mode.
   Confirm the scope in one line before starting: the whole system or one
   module.
3. **Any other case: ask**, once, before the first change:

   ```
   Does this system follow its own architecture that I should keep
   (legacy, a client's, another team's), or is the task to remodel it
   to the Veritas standard?
   ```

   Signs worth citing in the question, if you saw any: the repository is not
   in the team's organization; the code diverges from the stack conventions;
   the framework version is old; two patterns live side by side (`v1/` and
   `v2/`, for example).

**Record the answer** in the project's `CLAUDE.md`, in a "Veritas: keep mode"
or "Veritas: remodel mode" section, with one line on the reason. That is what
makes the next task land on step 1.

**With nobody to answer** (a scheduled task, `/veritas-en:run-tasks`):
assume **keep** and say so in the report. Changing a system's architecture
without anyone asking is the most expensive mistake; keeping it for nothing
costs, at most, a second pass.

## Keep, in practice

**Large or unfamiliar project? Start with the map.** Before opening file after
file, build the code graph with Graphify, which is free for code, and query it to
find the closest neighbour and what depends on what is about to change.
When and how: the `code-map` skill.

**The closest neighbour is the mould.** Before writing, open two or three parts
of the system that already do something like the task: a sibling screen, an
endpoint in the same module, a test of the same kind. Copy their shape:
folders, names, how they handle errors, how they validate, how they test.

**What still applies when keeping.** None of this is architecture:

- do not open a security hole, do not expose a secret, validate what comes from outside;
- the whole of `veritas-en:lgpd` in the code you write or change, and exposed
  data you find is an incident, never "observed, out of scope";
- do not lose data: reversible migrations, nothing destructive without confirmation;
- the `principles`: the simplest solution within what the system already uses.

**What you saw and did not touch goes in the report**, in an
"Observed, out of scope" section: dead code, inconsistent patterns, outdated
dependencies, something a remodel would solve. A security flaw you found goes at
the top of that section, and you ask before fixing it.

## Remodel, in practice

- **One part at a time.** Propose the order (module by module, or layer by
  layer) and confirm before starting. Remodelling everything in one PR cannot
  be reviewed.
- **Behaviour does not change together with structure.** First the remodel with
  the same behaviour, protected by tests; then, in another change, the new
  behaviour.
- **What has not been remodelled yet stays in keep mode.** While they live side
  by side, new code follows Veritas and old code follows its own architecture.

## Origin

Veritas skill bank, skill `existing-project` (`projeto-existente` in the
Portuguese plugin). Created on 2026-09-23: part of the house's work is in legacy
systems or ones built by other people, where the rule is not to change or create
anything outside the existing architecture, unless the task is precisely to
remodel it.

Corrections go through a PR to the repository, not by editing the local copy.
