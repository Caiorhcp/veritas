# The project brief

A brief is a short, current file that answers the questions every session would otherwise answer by opening files: what is this, where is X, how do I run Y, what will bite me. One read of the brief replaces a dozen exploratory reads.

## Where it lives

- If the tool loads a project instructions file automatically (`CLAUDE.md` for Claude Code, `AGENTS.md` for tools that read it, Cursor rules), keep the brief **short** and inside that file, or keep it in `PROJECT_BRIEF.md` and point to it with one line. In Claude Code, `@PROJECT_BRIEF.md` in `CLAUDE.md` imports it into every session (verified, see `tool-notes.md`); a plain mention without `@` leaves it to be read on demand.
- Choose by size: under ~60 lines, import it; larger, keep it on demand and import only the "Commands" and "Traps" sections.

## What goes in (and what stays out)

| In | Out |
|---|---|
| One-paragraph purpose and users | Marketing copy, history |
| Stack with versions that change behaviour (e.g. "Next.js 15: `params` is a Promise") | Every dependency |
| Map: the 5–15 folders/files that matter and what each holds | A full tree listing (the environment already has it) |
| Commands: dev, targeted test, full test, lint, typecheck, build, with the quiet flags that work here | Commands nobody runs |
| Data: where models/schemas live, how migrations run | Table-by-table schema dumps |
| Conventions the code does not reveal (naming, where business rules live, what not to touch) | Rules a linter already enforces |
| Traps: things that cost a past session time ("tests need `TZ=UTC`", "`/api/legacy` is still called by the mobile app") | Resolved bugs |
| Pointers to longer docs, each with when to read it | The content of those docs |
| Last reviewed date | Secrets, tokens, credentials, personal data |

Target: 40–120 lines. Every line must answer a question a future session would otherwise spend tool calls on.

## Keeping it current

- When a task changes something the brief states (a command, a folder, a convention), update that line in the same change.
- When a session spends more than a few calls discovering a fact, add the fact to "Traps" or "Map".
- When a line is no longer true, delete it; do not annotate it.
- Review date at the bottom. If it is older than the last structural change (new app, new package, framework upgrade), re-check the Map and Commands sections first.

## Writing it for the first time

1. Read the existing manifest files (`package.json`, `pyproject.toml`, `manage.py`, `README`), the top-level listing and the CI config: they give commands and structure cheaply.
2. Ask the human the three questions code cannot answer: what must never break, what is legacy, what is about to change.
3. Fill `templates/PROJECT_BRIEF.md`. Confirm each command by running it once (trimmed).
4. Show it to the human; they correct facts, you keep it short.
