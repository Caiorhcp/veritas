---
name: clickup
description: "Workflow for a team that tracks its work in ClickUp: pick up a task from its card, work against the acceptance criteria and close with a report on the task itself. Use when someone cites a ClickUp task by link, ID or name, pastes a card into the chat, starts or reviews a task, writes acceptance criteria, or documents what was delivered; and whenever running with nobody in the chat, in an autonomous session opened for a task (a folder with TASK.md or STATE.md)."
metadata:
  escopo: processo
  stacks: [todas]
  upstream:
    - registry: interno
  versao_verificada: "1.0"
---

# ClickUp — how work is done here

The card is the specification. Three moments: start, work, close.

**Autonomous session?** If you were started by an orchestrator or a scheduled
task, with nobody in the chat (the folder usually has `TASK.md` or `STATE.md`),
read [`autonomous-session.md`](autonomous-session.md) before going on. There is
nobody in the chat, the tools are different, and some rules below change shape.

## First of all: does the connector exist?

The `clickup_*` tools **do not come with the plugin**. They are the ClickUp
connector, which each person turns on once in their own Claude. The skill reaches
everyone; the connector does not.

If `clickup_get_task` is not available in this session, **say so in the first
sentence and do not make things up**. Do not describe a card you did not read, do
not pretend you posted a comment.

What still works without the connector — and it is most of it:

- The person pastes the card into the chat. You work normally against its
  acceptance criteria.
- At the end, you **deliver the report in the chat**, ready for them to paste as a
  comment. Same format, same requirement of an explicit ❌.
- Writing and reviewing a card (`task-anatomy.md`) depends on no connector.

Only the automatic reading and posting are lost. Say in one line that turning on
the ClickUp connector in Claude solves it, and keep working.

## The four hard rules

1. **A card that is not theirs: reading is fine, writing is not.** The connector
   reads with the person's account, and their account sees the whole workspace —
   **it does not filter by assignee**. You do the filtering. Before working on a
   card, check the `assignees` field:

   ```
   clickup_resolve_assignees(["me"])   → their id
   ```

   Not theirs? You may read it for context, and that is all. Do not work, comment
   or change anything — unless they explicitly ask on that card. A comment signed
   with their account on someone else's card is them speaking without having
   spoken.

2. **Status belongs to the person, never to you.** You never call
   `clickup_update_task` to move a status. You finish the work, post the report,
   and stop. Whoever answers for the card moves it. The only exception:
   `/veritas-en:run-tasks` moves the card it picks from the queue (label `agente`)
   to `doing`.

3. **Acceptance criteria are not invented.** If the card does not say what
   "done" is, it is not ready to start yet. Offer to write the criteria and wait
   for confirmation — do not deduce them from the title.

4. **The report goes on the task itself**, as a comment, at the end. Not in a
   loose file, not in a new doc, not just in the chat.

---

## 1. Start

First, find the card. Three cases, and the third is where mistakes happen:

**There is an ID or link** (`wdwmbdkj2c`, `app.clickup.com/t/<id>`) — straight:

```
clickup_get_task(task_id, include: ["description"])
```

**There is only the name or subject** ("the annual receipt task") — search:

```
clickup_search(keywords: "annual receipt", filters: {asset_types: ["task"]})
```

Found exactly one, and the name matches without doubt? Go on. Found several, or
none clearly matches? **Show what you found and ask which.** Never pick from the
list on your own — working on the wrong card costs more than a question.

**There is nothing** — ask which task it is before opening any file. Do not deduce
it from the branch, the diff or what you think is in progress.

Read the whole card before opening any file. Then:

- **Identify the stack** from the paths cited in the description (`crm/`,
  `src/modules/`, `app/`). The stack convention comes in by itself when the
  subject appears — if it did not, say which convention you are following and why.
- **Check that the card has "Acceptance criteria".** If not, it is in fact a
  draft, whatever its status. See `task-anatomy.md` and offer to write them —
  do not start with the code.
- **Read the "Assumptions made"**, when there are any. They are decisions taken
  without confirmation. If the work depends on one of them being right, ask first.

## 2. Work

The acceptance criteria are your checklist, one by one. They are not suggestions
and not a summary of the goal — they are the contract.

The house conventions still apply inside the task. The card says **what**; the
stack convention says **how**. When the two contradict each other, the card is
wrong until someone says otherwise — bring up the contradiction, do not choose on
your own.

**A divergence is not a violation until you know what was asked.** Code outside
the pattern may be a defect, may be an approved exception, may be the pattern that
is outdated. Ask before classifying it.

## 3. Close

Format in `report.md`. In one sentence: a comment on the task covering every
acceptance criterion, with an explicit ❌ on what was not met.

```
clickup_create_task_comment(task_id, comment_text: "<report>")
```

After that, stop. Say the report was posted and that the status waits for the
person. **Do not move the card.**

---

## Statuses change per list — read them, do not assume

**There is no single status flow in a workspace.** Each list has its own, and they
do not even share a language. Read the card's instead of assuming:

```
clickup_get_task(task_id, expand_statuses: true)   → available_statuses
```

Two real flows, from the same workspace, just so you recognize they really differ:

| Flow | Statuses |
|---|---|
| long, in Portuguese | `rascunho` (draft) → `suporte` (support) → `dev` → `em progresso` (in progress) → `t1` → `t2` → `t3` → `finalizado` (finished) → `produção` (production) |
| short, in English | `draft` → `to do` → `doing` → `ready to test` → `released` |

Using the wrong flow makes you read the state of the work backwards. A card in
`draft` and one in `rascunho` look alike; one in `released` and one in `produção`
too — but the middle of the list does not match, and that is where it is decided
whether the work was already validated.

## Task types and test stages

If the team has a guidelines doc (task types, test stages, flow rules), **it is the
source** and it applies to every space in the workspace. The summary below is the
model Veritas follows, for quick reference only. When in doubt, read the team's doc.

**Type** (a label on the card) says what the task is; **priority** says the speed.

| Label | Type | What it is |
|---|---|---|
| `s1` | Support | A system freeze or a critical data inconsistency |
| `s2` | Support | An improvement with high impact on a usage bottleneck |
| `s3` | Support | A visual improvement or a new feature in an existing product |
| `d1` | Dev | A new feature of higher urgency |
| `d2` | Dev | A new feature or innovation of lower urgency |
| `d3` | Dev | An unvalidated idea, for experimentation |

**Test stages** (the `t1`, `t2`, `t3` statuses):

| Status | Who tests | What |
|---|---|---|
| `t1` | the developer | checks their own delivery |
| `t2` | management and users | a controlled test, with test accounts in different states |
| `t3` | users in production | real use, collecting feedback |

What this changes in your work:

- **The test script belongs to the developer**, written during `em progresso`, so
  management understands what it will validate in `t2`. Deliver the script with
  the report.
- **A card in `rascunho` (or `draft`, in the other flow) was not approved by
  management.** Do not start work on it, even if the person is the assignee: say
  so and stop.
- **Deployment is not yours.** It belongs to whoever the team designated for it,
  after management's release and `t2`.

## Not confirmed yet

**Do not state these as rules.** If they matter for the decision, ask:

- **Where the test stages sit in the short flow.** Lists with the short flow have
  no `t1`/`t2`/`t3` columns. It is not known whether `ready to test` covers `t2`
  and `t3` together. Until someone on the team says so, record in the report the
  test stage the work is in, and do not move the card because of it.

---

## Origin

A pattern extracted from real cards and docs in a ClickUp workspace on
2026-09-21 — not a declared convention, but consolidated practice read from
ClickUp itself. The gaps are marked above instead of being filled by deduction.
Types and test stages came from the dev team's guidelines doc, read on 2026-09-23.

`autonomous-session.md` covers running with nobody in the chat, opened by an
external orchestrator or by a scheduled `/veritas-en:run-tasks`.
