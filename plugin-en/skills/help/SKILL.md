---
name: help
description: The Veritas menu — what is in the bank, how to install and update, how to submit a new skill, how to report one that failed. Runs only when the person calls it.
disable-model-invocation: true
metadata:
  escopo: geral
  stacks: [todas]
  upstream:
    - registry: interno
  versao_verificada: "1.0"
---

# Veritas — menu

Instructions for you, the agent. The person called `/veritas-en:help`.

If they did not say what they want, print the menu below **exactly as it is** and
stop. Do not explain Veritas first, do not offer a summary, do not ask anything
beyond the menu. If they already said what they want ("I want to submit a new
skill"), skip the menu and go straight to the matching section.

---

## The menu

```
VERITAS — engineering conventions from Veritas

  What I have          which skills are active and what each covers
  Install/update       get the latest version of the plugin
  Submit a skill       create a new rule and open a PR
  Report a problem     a skill did not trigger, or triggered and was ignored
  Find external skill  search the public skills.sh directory

Say which, or `/veritas-en:help <option>`.
```

---

## What I have

List the bank's skills, one line each. If you have access to the session's list
of installed skills, use it — it is the truth of their machine. Otherwise, use
this table:

| Skill | Covers | How it comes in |
|---|---|---|
| `principles` | choosing between approaches, evaluating a dependency, scope | by itself |
| `code-map` | a large or unfamiliar project, architecture, impact of a change; when to use Graphify and Ponytail | by itself |
| `existing-project` | a legacy system or another team's: keep its architecture or remodel | by itself |
| `lgpd` | personal data in code and in the agent's work, incidents, CI checks | by itself |
| `clickup` | pick up a task from its card, acceptance criteria, closing report | by itself |
| `official-docs` | look up a library's official docs for the project's version, audit a skill against the docs | by itself |
| `conventions` | day-to-day rules per stack (Next.js, Vite, NestJS, Django, React Native, Python, Bun + Hono) and for design | by itself |
| `nextjs-blueprint` | create, review or migrate a whole Next.js app | by itself |
| `vite-api-blueprint` | a React SPA with Vite and a Bun + Hono or NestJS API, from scratch or migrating | by itself |
| `django-blueprint` | a production Django project, from scratch or migrating | by itself |
| `react-native-blueprint` | a React Native app with Expo, from scratch or migrating | by itself |
| `lgpd-audit` | an LGPD audit of the whole codebase: data map, data subject rights, incidents | by itself |
| `stripe-subscriptions` | Stripe billing: subscriptions, credits, webhooks, Pix and boleto | by itself |
| `local-seo` | local SEO for a business with one or many locations | by itself |
| `token-economy` | a slow, expensive or forgetful session: cut the agent's tokens | by itself |
| `help` | this menu | only by `/` |
| `update` | get the latest version | only by `/` |
| `find-skills` | search for a public skill on skills.sh | only by `/` |
| `run-tasks` | pick the next card labelled `agente`, work on it and open the PR | only by `/` or a schedule |
| `environment` | check and adjust the machine's tools (Veritas, Firecrawl, Headroom, claude-mem) to the house standard | only by `/` |

Finish by saying that the first fifteen come in by themselves when the subject
appears; the last five only when the person calls them (`run-tasks` also through a
scheduled task).

The Portuguese version of every skill is in the `veritas` plugin, from the same
marketplace.

---

## Install / update

Delegate to the `update` skill and do not repeat its content here — it knows how
to detect where commands run, which changes the instructions completely.

If the person just wants the link to download by hand:

```
https://github.com/Caiorhcp/veritas/releases/latest
```

Warn that installing on top replaces the previous version, and that edits made to
the local copy are lost — corrections go through a PR.

---

## Submit a skill

You write the skill; the person brings the content. In this order:

1. **Ask what the rule states.** Which stack, what is forbidden, what is required,
   where it came from (official docs, an incident, a decision, consolidated
   practice). Do not invent a convention: if they cannot say, the rule does not
   exist yet.

2. **Decide the level.** A convention that applies to one project only **does not
   come in** — it goes into that repository's `CLAUDE.md`. The bank is for what is
   shared.

3. **Find out whether it is a new skill or a change to an existing one.** This step
   comes before writing anything, and getting it wrong produces duplicate
   conventions.

   **Search first.** If the rule touches a subject some skill already covers, it is
   a change:

   ```bash
   grep -rln "<rule term>" plugin/skills/ plugin-en/skills/
   ```

   **A change** — by far the most common case. A new skill is rare; fixing an
   existing rule happens every week. Find where the rule lives today and edit it
   there, in both languages (`plugin/skills/` in Portuguese, `plugin-en/skills/` in
   English). If the rule contradicts what is written, **change the existing
   text**; do not add a loose exception somewhere else, or the skill starts saying
   two things. Decide between the body and a supporting file by step 4.

   **A new skill** — only for a stack or subject the bank does not cover. Copy
   `plugin/docs/modelo-de-skill/` to `plugin/skills/<name>/` and its English
   version to `plugin-en/skills/<name>/`. Frontmatter with `name`, `description`
   and everything else inside `metadata`. The `description` must say **when** to
   use it, citing the terms a developer would use when asking for help — it is the
   description, not the body, that gets the skill chosen.

   **In both cases**, record the origin in the text: where the rule came from and
   when. Six months from now someone will want to know why.

4. **Respect the token policy.** `SKILL.md` holds what is consulted all the time:
   prohibitions, stack, the core. Detail goes into a supporting file next to it,
   which loads on demand. A new skill with 20 KB in its body is wrong even with good
   content.

5. **Validate before proposing**, if you can reach the repository:

```bash
cd plugin && uv run python tools/validate_skills.py skills && uv run python tools/validate_skills.py ../plugin-en/skills
```

If the command fails, say what it answered and ask them to run it in their own
terminal before opening the PR. **Do not skip the validation silently, and do not
deduce the environment from the failure** — what matters is that validation did
not happen, not where you are.

6. **Open the PR.** If they have the repository cloned **and you can reach their
   disk**, commit on a new branch. Otherwise, deliver the ready markdown and tell
   them to paste it into `plugin-en/skills/<name>/SKILL.md` through the GitHub
   website itself — you can create a file and open a PR without cloning anything.

CI checks the format and answers if something is missing.

---

## Report a problem

Three cases, and the difference between them is what fixes it:

**The skill did not trigger.** Ask for **the exact sentence** they used. That is
what the `description` is fixed with — without the sentence, the fix is a guess.
Also note what they expected to happen.

**The skill triggered and the rule was ignored.** More serious than the previous
one: the skill's text is not assertive enough. Ask for the part of the answer that
broke the rule and which rule it was.

**The rule is wrong or missing.** It becomes a PR, as in "Submit a skill".

In all three, offer to open an issue with what was collected:

```bash
gh issue create --repo Caiorhcp/veritas --title "..." --body "..."
```

---

## Find external skill

Delegate to the `find-skills` skill and do not repeat its content here.

---

## Origin

Veritas skill bank, skill `help` (`ajuda` in the Portuguese plugin).
Corrections go through a PR to the repository, not by editing the local copy.
