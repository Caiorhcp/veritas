---
name: environment
description: Checks the tools around Veritas on the person's machine (Veritas, Firecrawl, Headroom, claude-mem, lgpd-skills) and adjusts whatever is off the house standard, with confirmation. Runs only when the person calls it.
disable-model-invocation: true
metadata:
  escopo: geral
  stacks: [todas]
  upstream:
    - registry: interno
  versao_verificada: "1.0"
---

# Environment — the tools at the house standard

Instructions for you, the agent. The person called `/veritas-en:environment`.

**Output rule:** do not narrate. Check everything, propose the fixes in a single
message, apply what they confirm, and finish with **one report**, in the format at
the end.

The source of the decisions is `docs/FERRAMENTAS.md` in the Veritas repository
(in Portuguese). This skill only checks and applies what is decided there.

## 0. Where commands run

Everything here is about the person's machine. Use the shell that runs on it: in
Claude Code, the normal shell; in Cowork, Desktop Commander. Cowork's isolated
shell **does not count**: what it finds or changes is not their machine.

No access to the machine: a report with the state `not verifiable here`, with the
step 1 commands for them to run, and stop.

Find the operating system (`$env:OS` in PowerShell, `uname` in bash). The
environment variable commands differ between Windows and macOS/Linux.

## 1. Check

One item at a time. A command that does not exist means "not installed", not an
error. **A command that exists but breaks** (traceback, `ModuleNotFoundError`) is
another state: `installed with an error`. It is usually a leftover of an old
install. Show the last line of the error and where the executable is
(`Get-Command <name>` in PowerShell, `command -v <name>` in bash). Fixing it only
through step 2, with their yes.

| Item | How to check | House standard |
|---|---|---|
| **Veritas in Claude Code** | `claude plugin list` → `veritas-en@veritas` (or `veritas@veritas`), version and status; `gh release view --repo Caiorhcp/veritas --json tagName` for the latest | installed, `enabled`, on the latest version |
| **Firecrawl** | `firecrawl --status` | authenticated, with credit; never `setup defaults` |
| **Headroom** (team standard) | `headroom --version`; `headroom doctor`; the `HEADROOM_BEACON` variable; `claude mcp list` (look for `serena`) | installed and working, `HEADROOM_BEACON=off`, no Serena |
| **claude-mem** (not adopted) | `claude plugin list` (look for `claude-mem`); the `~/.claude-mem` folder | absent |
| **lgpd-skills** (optional) | `claude plugin list` (look for `lgpd-skills`) | either way: just report it |

Do not read the contents of `~/.claude-mem` or of any database or cache you find:
it may hold personal data from earlier sessions (`veritas-en:lgpd`). Knowing
whether the folder exists is enough.

## 2. Propose, in a single message

List only what is off the standard, with the command that fixes it. Ask for one
yes for the whole set, or item by item if they prefer.

| Off the standard | Fix |
|---|---|
| Veritas out of date in Claude Code | `claude plugin marketplace update veritas` and `claude plugin update veritas-en@veritas` |
| Veritas with a load error | show the `claude plugin list` message; do not try to fix it |
| Firecrawl not authenticated | they run `firecrawl login --browser` (the key is theirs, you do not type it) |
| Headroom missing | `uv tool install --python 3.13 "headroom-ai[all]"` (needs `uv`; without it, `pip install "headroom-ai[all]"`), then `headroom wrap claude --code-memory none` |
| Headroom with telemetry | Windows: `[Environment]::SetEnvironmentVariable("HEADROOM_BEACON","off","User")`. macOS/Linux: `export HEADROOM_BEACON=off` in `~/.zshrc` or `~/.bashrc` |
| Serena installed by Headroom | `headroom unwrap claude` and `headroom wrap claude --code-memory none` |
| claude-mem installed | `claude plugin uninstall claude-mem` |
| Headroom installed with an error | remove the leftover (`pip uninstall headroom-ai`, in the Python of the executable you found) and install as in "Headroom missing". Then `headroom --version` has to resolve to the new executable |
| The `~/.claude-mem` folder exists | just warn. It keeps what sessions captured. Deleting it is permanent and it is their decision: hand over the path and do not delete it |

A change that needs a restart (plugin, environment variable) goes under "left for
you to do".

## 3. Apply what they confirmed

Run the confirmed commands and check the item again. The report's state is what
the second check showed, not what the command promised.

Install only what is the team standard and only with their yes: Headroom.
lgpd-skills is optional: if absent, the report says "not installed" and that is it.
A missing Firecrawl is also just reported, because it needs their key
(`skills/official-docs/installation.md`).

## 4. Report

```
VERITAS — environment

  Veritas (Claude Code)   v4.0.0 · up to date
  Firecrawl               authenticated · 994 credits
  Headroom                installed · telemetry off · no Serena
  claude-mem              absent
  lgpd-skills             not installed (optional)

  Adjusted now
    · HEADROOM_BEACON=off (user)

  Left for you to do
    1. Restart Claude Code
    2. Decide about ~/.claude-mem: it keeps old sessions; deleting it is permanent
```

States per item: `ok`, `adjusted now`, `off the standard` (when they did not
confirm), `not installed`, `installed with an error`, `not verifiable here`.

## Origin

Veritas skill bank, skill `environment` (`ambiente` in the Portuguese plugin).
Created on 2026-09-23 for v1.0, when the house decided: Headroom as the team
standard, with telemetry off and no Serena; claude-mem not adopted. Decisions and
reasons in `docs/FERRAMENTAS.md`.

Corrections go through a PR to the repository, not by editing the local copy.
