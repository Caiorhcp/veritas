# Session lifecycle: continue, compact or start fresh

Every turn re-sends the conversation so far (with caching, at a lower rate for the cached part, but still counted). A session that has wandered through unrelated tasks charges for that history on every new question, and its old details compete for attention with the current task.

## Decide at each task boundary

| Situation | Do |
|---|---|
| Next task continues the same work and needs details already in context (files just read, a failing test you are mid-way through) | **Continue** |
| Same work, but the context is long and mostly old exploration or logs | **Compact** with explicit instructions on what to keep ("keep the decisions, the files changed and the open failures; drop exploration output"). Do it at a natural break, not in the middle of a fix |
| Next task is unrelated to what is in context | **Fresh session**. Write a handoff note only if anything from this session matters later |
| The session went down a wrong path and the context is full of it | **Rewind** to before the detour if the tool supports it; otherwise fresh session with a handoff note that records what was ruled out |
| You are about to step away for longer than the tool's cache lifetime | Finish the step and write the handoff note; the first message after a long idle gap re-processes the whole context anyway (verified for Claude Code) |
| A quick question about the current state that does not need to stay in the history | Use a side-question feature if the tool has one (Claude Code: `/btw`, which answers about the current session) |
| An unrelated one-off question (a production log, a different service) | Fresh session, or a subagent that returns a short answer; not the working session |
| Switching to a cheaper model for the rest of the work | Finish the step, write the handoff note, continue in a fresh session on the new model |

Compaction is not free: summarizing a long conversation is itself a large request (verified for Claude Code). If you do not need continuity, a fresh session with a short handoff is cheaper than a compaction.

## Handoff notes

A handoff note lets the next session start from facts instead of re-deriving them. Write it to a file the next session will read (for example `.agent/handoff.md`, git-ignored, or the task tracker), using `templates/HANDOFF.md`.

Rules:

- **Facts, not story.** "Refund rounding fixed in `orders/services.py:88`; test `test_partial_refund` green" beats a narrative of the afternoon.
- **What was ruled out, with the reason.** This is the most expensive knowledge to lose: without it the next session tries the same dead ends.
- **The exact next step** and how to verify it (the targeted command).
- **Pointers, not pastes.** Reference files and line ranges; do not paste code or logs.
- **No secrets.**
- 15–40 lines. If it is longer, it is a project doc or a brief update in disguise; move durable facts into the brief.

## Starting from a handoff

1. Read the brief (if not auto-loaded), then the handoff note.
2. Verify the claimed state with one cheap check (run the targeted test named in the note, or `git status --short`).
3. Continue from "Next step". Delete or archive the note when its work is merged.
