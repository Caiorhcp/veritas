# Auditing a skill against the official docs

Part of `official-docs`. Two uses: **checking** a Veritas skill that already
exists, or **researching** for a new skill. Step 1 of `SKILL.md` (test the
capability) applies here too. Without Firecrawl, the audit does not happen: say
so and stop. An audit done from memory only repeats what the skill already says.

## Checking an existing skill

### 1. Separate fact from decision

Read the skill's `SKILL.md` and all its supporting files. Build two lists:

- **Library facts**: everything the docs can confirm or refute. A function,
  hook, decorator or option name; a CLI command; a config key; a path the
  framework requires (`src/app/`, `app.module.ts`); a minimum version; a default
  behaviour.
- **House decisions**: prohibitions, layers, choices between libraries, our
  folder names. A decision is not audited against the docs. Only one thing is
  checked on it: whether it is still **possible** in the current version (e.g.
  the required library was not discontinued).

The list of facts is the scope. **The audit ends when every fact on the list has
a state and a URL.**

### 2. Check the metadata

- `metadata.upstream.url` answers and matches the library's row in `sources.md`.
  A mismatch between the two goes into the report.
- `versao_verificada` against the latest published version. Look it up for free,
  before spending credit:

  ```bash
  npm view <package> version        # registry: npm
  pip index versions <package>      # registry: pypi
  ```

  If the command does not exist in the shell, use the repository's releases page.

### 3. Budget before scraping

Count the facts. Estimate: about 2 credits per fact (one `map` shared per site,
one `scrape` per page). If it goes over 10 credits, say the number and wait for
the yes. Facts on the same page cost one page.

### 4. Classify each fact

For each fact, find the page (steps 3 and 4 of `SKILL.md`) in the **latest
published version** and mark it:

| State | When |
|---|---|
| `confirmed` | the current docs say the same |
| `outdated` | the current docs say something else; note what |
| `removed` | the docs mark it as removed or deprecated |
| `not found` | three pages later, nothing; does not count as the skill's error |

### 5. Report

One block, once:

```
AUDIT — veritas-en:<skill>

  Checked against     <lib> <published version>   (skill said <versao_verificada>)
  Facts checked       <n>   · confirmed <n> · outdated <n> · removed <n> · not found <n>
  Credits spent       <n>

  Outdated
    · <file>:<short excerpt> — the docs say <Y>. <url>

  Removed
    · <file>:<short excerpt> — <what replaces it>. <url>

  House decisions affected
    · <rule> — <why it is no longer possible>. <url>

  Proposal
    <text diff, ready for a PR>
```

Raise `versao_verificada` in the proposal **only** if every fact ended up
`confirmed` or `not found`. With any `outdated` pending, the verified version stays
the old one, which is the truth.

### 6. Delivery

Do not edit the installed copy: it is overwritten on the next update. Deliver the
proposal and follow the PR flow in `/veritas-en:help` → "Submit a skill". A change
to a house decision does not go straight into the proposal: present the problem
and leave the decision to whoever maintains the bank.

## Researching for a new skill

A new skill is born from two sources, and the work here is keeping them apart.

1. **Gather the facts** of the stack from the official docs: the project
   structure the framework requires, commands, core APIs, the current version,
   what was deprecated in the last two majors. Each fact with its URL.
2. **List the open decisions**: every choice the docs leave free (which ORM,
   where the business logic lives, how to validate). Do not fill them in. A
   convention invented by the agent is not a house convention.
3. **Deliver both lists** for the person to decide the second, and follow
   `/veritas-en:help` → "Submit a skill" with their decisions.

The new library goes into `sources.md` in the same PR.
