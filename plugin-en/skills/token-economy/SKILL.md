---
name: token-economy
description: Cuts the tokens a coding agent spends and keeps its context sharp on real projects - project brief file, search-first reading, trimmed command and test output, no re-reads after edits, batched tool calls, log digests, subagent delegation, fresh-session handoffs, cache-friendly habits and before/after measurement. Use when a session feels slow, expensive or forgetful, when usage limits are hit, when the user asks to save tokens, reduce context, cost or usage, when starting work on a large repository, or when asked to review a session transcript for waste.
license: MIT
metadata:
  escopo: specialist
  author: Caio Gonçalves
  language: en
  summary: Habits and an audit procedure that cut agent token use and keep context focused, with a project brief, handoff notes, per-tool notes verified against official docs and a before/after measurement method.
  tags:
  - tokens
  - context
  - cost
  - claude-code
  - cursor
  - gemini-cli
  - productivity
  - agents
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Token economy

Everything a tool returns stays in the conversation and travels with every later request, so the cost of a careless call is paid again on each turn after it. Treat context as a **budget**: each read, command and paste is a purchase, and you buy only what the next decision needs. A lean context is also a sharper one: the facts that matter are not buried under logs nobody needed.

This skill is about *what enters the context*. It does not decide how big a code change should be; if you use the free Veritas, Ponytail covers change size and its `mapa-do-codigo` skill covers when to build a code graph instead of searching.

Two modes:

- **Working mode** (default): apply the habits below while doing any task.
- **Audit mode**: when asked to review a session, a transcript or usage numbers, run the audit procedure and produce the waste report.

## Working mode

### 1. Orient from the brief, not from the tree

At the start of a session, read the project brief if it exists (`PROJECT_BRIEF.md` or the section the project uses in `CLAUDE.md`/`AGENTS.md`). It tells you the stack, where things live, the commands, and the traps, so you do not rediscover them by opening files. If there is no brief and the project will see more than a few sessions, offer to write one with `templates/PROJECT_BRIEF.md`; rules for keeping it short and current are in `references/brief-file.md`.

When your work changes a fact the brief states (a command, a folder, a convention), update that line in the same task.

### 2. Read like a buyer

- **Search before you open.** Find the symbol or string, then open only the file the search points to.
- **Read a range, not the file**, when you know where the relevant part is (search results give line numbers). Open a whole file only when you need its whole shape.
- **Skip what is generated**: lock files, `dist/`, `build/`, `.next/`, coverage, minified bundles, vendored code, snapshots, migrations you are not touching. Exclude them from searches explicitly.
- **Use the tool's ignore mechanism** where it exists, so generated and secret files never enter context. Mechanisms differ per tool; check `references/tool-notes.md` before assuming a file like `.claudeignore` exists.
- **Ask for the shape before the content**: a directory listing, a file's line count, a `--stat` diff, a schema's table names. Then decide what to open.

### 3. Run like a buyer

- **Target the run**: the one test file or test name you changed, not the whole suite; the package you touched in a monorepo; `--changed`/`--last-failed` style flags where the runner has them.
- **Trim the output**: quiet or dot reporters, failures only, short tracebacks, and a tail on anything that can scroll. Per-runner flags are in `references/command-output.md`; confirm them with `--help` on the installed version.
- **Run the full suite once** at the end, trimmed to the summary and the failures.
- **Never paste a full log into your reasoning.** Filter it first (errors, the last N lines, the first failure), or hand it to a subagent that returns a digest (step 6).

### 4. Edit without re-reading

After an edit succeeds, the tool result is your receipt: do not re-open the file to check it. Re-read only a small range when a later step depends on exact surrounding lines you have not seen, or when something else (a formatter, a code generator, the human) may have changed the file. To verify behaviour, run the targeted test rather than reading the code again.

### 5. Batch independent calls

When several reads, searches or commands do not depend on each other, issue them together in one turn instead of one per turn. Fewer turns means fewer times the whole conversation is re-sent. Keep dependent steps sequential.

### 6. Delegate the noisy parts

Work that produces a lot of output and only a small answer belongs in a subagent where the tool supports one: running a full test suite, scanning a large log, surveying an unfamiliar area of the codebase, reading long documentation. Brief it with the exact question and the format of the answer (for example "return the failing test names and the first assertion message for each, max 20 lines"). Its intermediate output stays in its own context; only the digest enters yours. Subagents still consume usage, so do not delegate a lookup you could do with one search.

### 7. Choose effort and model per task, and keep them stable

Use the lighter model or lower reasoning effort for mechanical work (renames, formatting, boilerplate, simple lookups) and the stronger setting for design, debugging and anything ambiguous. Decide at the start of a task, not in the middle: in tools with prompt caching, switching model or effort mid-session can force the next request to re-process the whole conversation (verified for Claude Code; see `references/tool-notes.md`). To move the rest of the work to a cheaper model, finish the step, write a handoff note and continue in a fresh session on that model.

### 8. Keep the session's prefix stable

Prompt caching reuses the unchanged start of each request. Things that rewrite that start (switching model, connecting or removing tool servers, toggling plugins, compaction) make the next request pay full price. Do them at task boundaries, not mid-task. Details and the verified list are in `references/tool-notes.md`.

### 9. End sessions on purpose

A session that has drifted across unrelated tasks carries stale context on every turn. At a task boundary, decide: continue, compact, or start fresh with a handoff note. The decision table and the handoff template are in `references/session-lifecycle.md` and `templates/HANDOFF.md`.

## Audit mode

Use when the human asks "where did my tokens go", shares a transcript, or wants a usage review.

1. **Collect the evidence**: the transcript (or a description of the session), and any usage numbers the tool shows (see `references/measurement.md` for what each tool exposes). If there are no numbers, estimate from the transcript with the method in `references/waste-patterns.md` and label every number as an estimate.
2. **Scan for waste** using every pattern in `references/waste-patterns.md`. For each hit, quote the turn (or describe it), name the pattern, and estimate its cost.
3. **Check tool assumptions**: any claim in the transcript about a tool feature (an ignore file, a command, a setting), made by the human or the agent, is checked against `references/tool-notes.md`. Correct the false ones in the report and give the documented alternative.
4. **Rank** findings: first by the size of the tool output that entered the context (largest first), then the turn-based patterns (extra turns, cache breakers, session drift), which get a qualitative estimate.
5. **Recommend** one concrete change per finding: a habit, a flag, a brief entry, an ignore/deny rule, a hook, a subagent. Prefer changes that apply to every future session over one-off advice.
6. **Draft the durable artifacts the transcript shows are missing**: a handoff note when work continues in another session, a brief when the same facts were rediscovered. Fill what the transcript shows, mark everything else `<unknown — fill in>`, and label commands "unverified" until someone runs them once.
7. **Define the measurement**: how the human will compare before and after (`references/measurement.md`).

Done when every pattern in the catalogue has a status (hit, no hit, or cannot tell from this evidence), and every hit has a recommendation and an estimate.

The report format is `templates/waste-report.md`: Summary, Findings (largest first), Patterns with no hit or not checkable, Tool assumptions corrected, Changes to make once, Measurement plan.

## Guardrails

- Saving tokens never justifies skipping verification. Trim the output of a check; do not skip the check.
- Never filter away errors you have not read. A tail or grep that might hide the real failure gets widened before you conclude.
- Never put secrets into the brief or a handoff note; reference where they live instead.
- State a tool feature as fact only when `references/tool-notes.md` marks it verified, or after you check the tool's official docs yourself. Otherwise say it is unverified.

## Reference files

Load each only when the step needs it.

- `references/brief-file.md` — what goes in the project brief, size limits, upkeep rules (step 1).
- `references/command-output.md` — quiet, targeted and failures-only flags per test runner, linter, build tool and VCS (step 3).
- `references/tool-notes.md` — per-tool features (ignore files, context and usage commands, caching, subagents, compaction), each with its official source and verification status (steps 2, 6, 7, 8).
- `references/session-lifecycle.md` — continue vs compact vs fresh session, handoff notes (step 9).
- `references/waste-patterns.md` — the catalogue for audit mode.
- `references/measurement.md` — how to compare usage before and after a change.
- `templates/PROJECT_BRIEF.md`, `templates/HANDOFF.md`, `templates/waste-report.md`.

Part of Veritas (free, MIT): https://github.com/Caiorhcp/veritas.
