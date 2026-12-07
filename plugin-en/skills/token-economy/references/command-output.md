# Command output: targeted, quiet, failures-first

Flags change between versions. Before using a flag the first time in a project, confirm it with `<tool> --help` (one short call that pays for itself) and record the working command in the project brief, so later sessions skip the check.

## General shapes

| Need | POSIX shell | PowerShell |
|---|---|---|
| Last lines only | `cmd 2>&1 \| tail -n 40` | `cmd 2>&1 \| Select-Object -Last 40` |
| First failure and context | `cmd 2>&1 \| grep -n -m 5 -A 8 -E "FAIL\|Error\|error:"` | `cmd 2>&1 \| Select-String -Pattern "FAIL\|Error" -Context 0,8 \| Select-Object -First 5` |
| Count before reading | `cmd \| wc -l` | `(cmd \| Measure-Object -Line).Lines` |
| Save, then read a slice | `cmd > /tmp/out.log 2>&1; tail -n 60 /tmp/out.log` | `cmd *> $env:TEMP\out.log; Get-Content $env:TEMP\out.log -Tail 60` |

Saving to a file first lets you look at a different slice later without re-running the command. Widen the slice before concluding anything if the cut might hide the cause.

## Test runners

| Runner | Targeted run | Quieter / failures-first |
|---|---|---|
| pytest | `pytest tests/test_orders.py::test_refund` · `-k "refund and not slow"` · `--lf` (last failed) | `-q -x --tb=short` (`--tb=line` for one line per failure), `--disable-warnings` |
| Django test runner | `python manage.py test orders.tests.test_refund.RefundTests.test_partial` | `--verbosity 0 --failfast` |
| Jest | `npx jest src/orders/refund.test.ts -t "partial refund"` · `--onlyChanged` · `--onlyFailures` | `--silent` (hides console output), `--bail` |
| Vitest | `npx vitest run src/orders/refund.test.ts -t "partial refund"` · `--changed` | `--reporter=dot`, `--silent`, `--bail=1` |
| Bun | `bun test src/orders/refund.test.ts -t "partial refund"` | `--bail` |
| Playwright | `npx playwright test tests/checkout.spec.ts -g "pays with card"` · `--last-failed` | `--reporter=line`, `-x` (stop on first failure) |
| Go | `go test ./orders -run TestRefund` | quiet by default; avoid `-v` unless debugging one test |
| Cargo | `cargo test refund` | `-q` |

Run the full suite once before handing over, trimmed to the summary and failures (for example `pytest -q 2>&1 | tail -n 30`).

## Type checkers, linters, builds

| Tool | Command |
|---|---|
| TypeScript | `npx tsc --noEmit --pretty false 2>&1 \| head -n 40` (plain, one line per error) |
| ESLint | `npx eslint src/orders --quiet` (errors only, no warnings) |
| Ruff | `ruff check src/orders --output-format concise` |
| mypy | `mypy src/orders 2>&1 \| tail -n 30` |
| Next.js build | `npm run build 2>&1 \| tail -n 40` (route table and errors are at the end) |
| Vite build | `npx vite build --logLevel warn` |
| Django | `python manage.py check` (short by default) |

## Package managers

| Tool | Quieter install |
|---|---|
| npm | `npm ci --no-audit --no-fund --loglevel=error` |
| pnpm | `pnpm install --reporter=silent` (errors still print) |
| pip | `pip install -q -r requirements.txt` |

## Git

| Need | Command |
|---|---|
| What changed | `git status --short` |
| Size of changes before reading them | `git diff --stat` |
| One file's diff | `git diff -- path/to/file` |
| Recent history | `git log --oneline -n 15` |
| A commit's scope | `git show --stat <sha>` |
| No pager in agents | prefix with `git --no-pager` or set `GIT_PAGER=cat` |

## Making it automatic

- Put the project's preferred targeted and quiet commands in the brief's "Commands" section.
- Where the tool supports hooks that rewrite commands before they run (Claude Code `PreToolUse`, see `tool-notes.md`), a hook can append the filter to test commands for every session. Keep the filter loose enough to show the first failure in full.
