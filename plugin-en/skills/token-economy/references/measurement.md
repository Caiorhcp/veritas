# Measuring before and after

Claims like "this saves 40%" mean nothing without a comparison you can repeat. Measure the same kind of task before and after a change.

## What each tool shows (see `tool-notes.md` for verification)

| Tool | Where to look |
|---|---|
| Claude Code | `/usage` (aliases `/cost`, `/stats`): session tokens by model (input, output, cache read, cache write) and estimated cost; on plans, an attribution breakdown and recommendations. `/context`: what currently fills the window. The status line can display context usage continuously. Teams: Console usage page, analytics, OpenTelemetry export. |
| Cursor, Gemini CLI, Codex CLI, others | Not verified for this pack; check the tool's docs for a usage or cost view before planning a measurement. If none exists, use the provider's billing/usage page with one task per time window. |

## Method

1. **Pick 2–3 representative tasks** from the project's real work (a bug fix with a failing test, a small feature, a refactor). Write each as a fixed prompt.
2. **Baseline**: run each task in a fresh session, record from the usage view: total input, output, cache read/write, and the number of turns. Record whether the task succeeded.
3. **Apply one change** (brief file, ignore/deny rules, quiet test command, hook, subagent policy).
4. **After**: run the same prompts in fresh sessions, same model and effort. Record the same numbers.
5. **Compare per task**: tokens per successful task, turns per task. A change that lowers tokens but makes a task fail or need a follow-up is a regression.
6. **Repeat** each run at least twice if the numbers are close; agent runs vary.

If the audit started from estimates only (a transcript without numbers), the first measured baseline replaces those estimates; never compare a measurement against an estimate.

## Recording sheet

| Task | Variant | Model / effort | Turns | Input | Output | Cache read | Cache write | Succeeded? | Notes |
|---|---|---|---|---|---|---|---|---|---|
| fix-refund-rounding | baseline | | | | | | | | |
| fix-refund-rounding | + brief + quiet tests | | | | | | | | |

## Reading the numbers honestly

- Cache reads are cheaper than fresh input but not free; report them separately.
- Do not compare a session that hit a cache-lifetime gap with one that did not.
- Usage views computed locally are estimates; billing pages are authoritative.
- One change at a time, or you will not know which one helped.
