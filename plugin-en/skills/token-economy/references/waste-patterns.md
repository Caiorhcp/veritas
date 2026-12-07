# Waste patterns (audit catalogue)

Check every pattern against the transcript. Record hit (with where and an estimate), no hit, or cannot tell from this evidence (say what would tell). Estimates are rough: count lines or characters of the tool output that entered the context, and remember that each later turn re-sends it.

| # | Pattern | How it shows in a transcript | Fix |
|---|---|---|---|
| W1 | **Tree crawling** | Many directory listings and file opens at the start, before any search, to "understand the project" | Project brief; search-first reading |
| W2 | **Whole-file reads for one function** | Opening a large file to look at one symbol, either before any search or when a search already gave the line | Read a line range around the search hit |
| W3 | **Generated or vendored files read** | Lock files, `dist/`, `.next/`, `node_modules/`, minified bundles, coverage reports, snapshots in tool results | Exclude in searches; tool ignore/deny rules (`tool-notes.md`) |
| W4 | **Re-reading after edit** | The same file opened again right after a successful edit, with no external change in between | Trust the edit result; run the targeted test instead |
| W5 | **Repeated identical reads** | The same file (or same range) read several times in one session without changes | Keep notes of what you learned; re-read only changed ranges |
| W6 | **Full-suite runs during iteration** | The whole test suite run after each small change, or re-run with nothing changed "to be sure" | Target the test file or name; full suite once at the end |
| W7 | **Untrimmed command output** | Hundreds of lines of passing tests, install progress, build route tables, deprecation warnings | Quiet/dot reporters, failures-only, `tail`; see `command-output.md` |
| W8 | **Logs pasted into reasoning** | Long server or CI logs pasted by the human or fetched whole, then reasoned over | Filter (errors, last N lines, first failure) or a subagent digest |
| W9 | **One call per turn for independent work** | Sequential turns each doing one search or read that did not depend on the previous one | Batch independent calls in one turn |
| W10 | **Noisy work in the main context** | Large survey, docs reading or log triage done inline when only a short answer was needed | Delegate to a subagent with an answer format |
| W11 | **Session drift** | Several unrelated tasks in one long conversation; early context irrelevant to the current task | Fresh session per unrelated task; handoff notes |
| W12 | **Mid-task cache breakers** | Model switches, effort changes, connecting/removing tool servers or toggling plugins in the middle of a task | Choose model/effort at task start; change tooling at task boundaries |
| W13 | **Oversized always-loaded instructions** | Project instruction files with long workflows, pasted docs or history, loaded every session | Keep the brief short; move workflows into on-demand skills or docs |
| W14 | **Rediscovering known facts** | The agent figures out the test command, the env setup or a known trap that a previous session already solved | Add it to the brief's Commands/Traps |
| W15 | **Re-trying ruled-out paths** | A new session repeats an approach a previous session already abandoned | Handoff note with "Ruled out" |
| W16 | **Over-thinking mechanical work** | Highest effort or largest model used for renames, formatting or boilerplate | Lower effort or lighter model for mechanical tasks |
| W17 | **Unused tool servers and integrations** | Many MCP servers or integrations connected but not used in the session | Disable what the task does not need (`tool-notes.md`) |
| W18 | **Images and screenshots accumulating** | Many screenshots attached across turns when one would do | Attach the one that matters; describe the rest in text |

## Estimating

Rough rule: tokens ≈ characters ÷ 4 for English text and code (other languages and dense symbols run higher). It is a heuristic, not a tokenizer; always mark the result "estimated". When only line counts are known, use these defaults so estimates are consistent between audits:

| Output type | Characters per line (default) |
|---|---|
| Source code | 40 |
| Lock files | 35 |
| Test runner output | 45 |
| Docs / Markdown | 60 |
| Server or CI logs | 120 |

- **Size-based patterns** (W2–W8, W10, W13, W18): estimate the output that entered the context.
- **Turn-based patterns** (W1, W9, W11, W12, W14, W15): count the extra turns or calls; each extra turn re-sends the whole context, mostly at the cached rate. A cache breaker (W12) re-processes the whole context once at full price. Give these a qualitative size (small / medium / large relative to the session) unless the tool shows numbers.
- Multiply by later turns only for an upper bound on re-send cost, and say that caching bills most of it at the cached rate.
- If the estimated total exceeds what a context window holds, the session was compacted or truncated somewhere; say so, since compaction is itself a large request.
- When the tool shows real numbers (see `measurement.md`), prefer them and use estimates only to split them by cause.
