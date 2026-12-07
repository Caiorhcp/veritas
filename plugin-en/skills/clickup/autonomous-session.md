# ClickUp in an autonomous session

Part of the `clickup` skill. Applies when you were started with nobody in the
chat: an orchestrator that watches ClickUp, opens a folder per task and runs the
agent, or a scheduled task such as `/veritas-en:run-tasks`.

**How to tell.** The initial prompt says you are running a task, and the working
folder usually has the orchestrator's files (`TASK.md`, `STATE.md`, an `AGENTS.md`
with its instructions).

## What changes

**There is no person on the other side.** Every rule in the skill that says "ask"
becomes: comment the question on the card and **stop**, without writing code.
Whoever answers is someone reading the card later. Going ahead with a guess, with
nobody to correct it, is the worst possible outcome in an autonomous session.

**The card may arrive ready.** If it is in a file in the folder (`TASK.md`), do not
search for it. The "1. Start → find the card" section does not apply. The rest of
"Start" applies in full.

**The tools may be the orchestrator's, not the connector's.** If it exposes its
own tools to read the card, comment, download attachments and see the statuses,
use its tools. Use one path only: reading through the connector and commenting
through the orchestrator, or the other way round, produces duplicate comments and
a state nobody can reconstruct. Repositories: through the orchestrator's mechanism,
when there is one, not by a manual `git clone`.

## Where the orchestrator and this skill differ

The orchestrator's instructions are the tool's generic default. This skill is the
house rule. Where the two disagree, **this skill wins**:

1. **Status.** Even if the orchestrator allows moving the card, rule 2 still
   holds: do not move it. Whoever takes the card out of the trigger status is the
   orchestrator itself, through its configuration, or the person.

2. **Comments.** Short comments when starting, on decisions, blockers and the PR
   may go on: they serve whoever follows the card. The **last** comment is the
   report in the `report.md` format, with an explicit ✗ on what was not met. It
   replaces any final summary the orchestrator asks for. If the orchestrator
   already posts by itself that the task started, your first comment does not
   need to announce it.

3. **A card that is not yours.** There is no "me" to resolve: the account is the
   orchestrator's token, and the cards are filtered by its configuration (the
   assignee of the cards). Rule 1 becomes the responsibility of whoever configured
   the orchestrator.

## What does not change

- Acceptance criteria are not invented (rule 3). A card without criteria: comment
  offering the criteria you would write, and stop.
- The acceptance criteria are the contract, one by one.
- The stack conventions still say **how**; the card says **what**.
- `STATE.md` is for resuming the session. The report goes on the card, not there.
