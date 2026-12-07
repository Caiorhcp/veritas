---
name: update
description: Updates Veritas to the latest published version and reports in a single report what worked, what failed and what is left. Runs only when the person calls it.
disable-model-invocation: true
metadata:
  escopo: geral
  stacks: [todas]
  upstream:
    - registry: interno
  versao_verificada: "1.0"
---

# Updating Veritas

Instructions for you, the agent. The person called `/veritas-en:update`, or
accepted the new-version notice.

**Output rule, above everything:** do not narrate the steps while executing.
Execute silently and finish with **a single report**, in the format of the last
section. Once. No "I'll check…", no "now I'll download…", no repeating the report
after a question.

## 0. Test the capability, not the environment

This decides everything that follows, and getting it wrong produces a lying report.

**Do not try to guess which environment you are in.** Test directly the only thing
that matters — whether you can talk to GitHub:

```bash
gh release view --repo Caiorhcp/veritas --json tagName 2>&1 | head -3
```

**It answered with the tag** — follow the normal flow, steps 1 to 4.

**It did not answer** — `gh` missing, not authenticated or no network. You **cannot**
check the Release or install anything from here. Emit the report with the state
`not verifiable here` and hand over the commands for them to run in their own
terminal.

Do not say `failed`, and **do not say they need to install `gh`**. You cannot know
whether `gh` is missing on their machine or only where you execute from. If it
really is missing, they find out with the first command they run, and `gh`'s own
message is clearer than your guess.

**Why not guess the environment.** The previous version of this skill decided by
disk access (`ls ~/.claude`, `ls ~/workspace`) and called a sandbox anything that
did not find them. There is a third case that reasoning did not foresee, and it is
where Cowork lands: **it reaches the person's disk through a mounted path, but has
no `gh` and no credential.** The answer came out right by coincidence. Capability is
tested by using it, not by deducing it.

### If `gh` answers, one question is still left

Working is not enough: the file has to land where they can reach it. Before
reporting `downloaded`, check where the download stopped:

```bash
pwd && ls -la *.plugin
```

If the path is not one they recognize and can open, the file landed in an isolated
environment and disappears. In that case the state is `not verifiable here`, not
`downloaded` — reporting success for a file nobody will find is the worst possible
outcome.

## 1. Gather the state

```bash
gh release view --repo Caiorhcp/veritas --json tagName,publishedAt,body
```

Installed version: the `version` field of the plugin's `.claude-plugin/plugin.json`.

If it is already the latest, emit the report with the state `already up to date`
and stop.

## 2. Before touching anything, check for local edits

If the person has the repository cloned:

```bash
cd ~/workspace/veritas && git status --short plugin-en/
```

**If there are uncommitted changes in `plugin-en/skills/`, stop.** Do not update.
Emit the report with the state `blocked` and list the files — installing on top
silently erases them, and work lost without warning is worse than being out of date.

## 3. Update

It depends on how the plugin was installed. Find out by using it:
`claude plugin marketplace list` shows the `veritas` marketplace and its source.

**Claude Code, GitHub marketplace** (`Source: GitHub`):

```bash
claude plugin marketplace update veritas
claude plugin update veritas-en@veritas
```

**Claude Code, local folder marketplace** (`Source: Directory`): `git pull` alone
is not enough, because the installed plugin is a copy.

```bash
cd ~/workspace/veritas && git pull
claude plugin marketplace update veritas
claude plugin update veritas-en@veritas
```

In both cases, the new version only applies after restarting Claude Code: that
goes under `left for you to do`.

**Cowork, or without `claude` on the PATH:**

```bash
gh release download --repo Caiorhcp/veritas --pattern "veritas-en.plugin" --clobber
```

The download delivers the file; the person installs it, by dragging it into a
conversation. That counts as `left for you to do`, not as a failure.

## 4. Emit the report

One block, in the format below. Fill only the sections that apply.

```
VERITAS — update

  Before    v3.0.0
  Now       v4.0.0
  State     updated

  What's new
    · English plugin veritas-en
    · stack conventions and blueprints

  Left for you to do
    1. Restart Claude — plugins load when the session opens
```

Possible states: `updated`, `already up to date`, `downloaded`, `blocked`,
`not verifiable here`, `failed`.

Template for the `not verifiable here` state:

```
VERITAS — update

  Installed   v4.0.0
  Published   could not check
  State       not verifiable here — gh did not answer from where I execute

  Left for you to do
    1. In your terminal:
       gh release view --repo Caiorhcp/veritas
    2. If there is a newer version:
       gh release download --repo Caiorhcp/veritas --pattern "veritas-en.plugin"
    3. Drag the .plugin into a conversation and install on top
```

## When it fails: cause, what is left, link

Say **what failed** and **what the person does now**. Never just "there was an error".

| What happened | Write under "Left for you to do" |
|---|---|
| `gh` did not answer in step 0 | Not a failure — state `not verifiable here`. Hand over the commands for them to run in their terminal, and the link: `https://github.com/Caiorhcp/veritas/releases/latest`. Do not tell them to install `gh`: you do not know whether it is missing there |
| `gh` answered, but asks for authentication | Run `gh auth login`, then `/veritas-en:update` again |
| No release published | Nothing to do — use the marketplace install (`claude plugin marketplace add Caiorhcp/veritas`) |
| No network | Try again when there is a connection |
| `git pull` with a conflict | Resolve the conflict, or `git stash` if the local change does not matter — links do not help here, show the conflicting files |
| Uncommitted local change | Turn it into a PR first: `git checkout -b my-rule`, commit, `gh pr create` |

Example of a failure report:

```
VERITAS — update

  Before    v4.0.0
  Now       v4.0.0 (no change)
  State     failed — gh not found on the PATH

  Left for you to do
    1. Download: https://github.com/Caiorhcp/veritas/releases/latest
    2. Drag the .plugin into a conversation and install on top
    3. Restart Claude
```

## Publishing, on the other side

If the caller is the person who maintains the bank and wants to **publish**:

```bash
# in the plugin/ folder; 1. raise the version in both .claude-plugin/plugin.json files
uv run pytest tests/ -v
uv run python tools/empacotar.py
gh release create v4.0.1 dist/veritas.plugin dist/veritas-en.plugin --notes "what changed"
```

## Origin

Veritas skill bank, skill `update` (`atualizar` in the Portuguese plugin).
Corrections go through a PR to the repository, not by editing the local copy.
