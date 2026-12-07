# Tool notes (verified against official docs)

Each entry says where it was checked and when. Tools change often: if the installed version behaves differently, trust the tool and its current docs over this file. **Verified** = read in the official docs on the date shown. **Unverified** = not found in official docs; do not present it as fact.

Last checked: 2026-11-30.

## Claude Code

Sources: [Manage costs](https://code.claude.com/docs/en/costs), [Prompt caching](https://code.claude.com/docs/en/prompt-caching), [Commands](https://code.claude.com/docs/en/commands), [Memory](https://code.claude.com/docs/en/memory), [Permissions](https://code.claude.com/docs/en/permissions), [Context window](https://code.claude.com/docs/en/context-window), [Settings reference](https://code.claude.com/docs/en/settings-reference).

| Topic | What the docs say | Status |
|---|---|---|
| Usage numbers | `/usage` shows the session's token usage by model (input, output, cache read, cache write) and an estimated cost; `/cost` and `/stats` are aliases. Subscribers also see plan usage, an attribution breakdown (skills, subagents, plugins, MCP servers) and recommendations. Totals reset on `/clear`. | Verified |
| Cache statistics | Recent versions add a `Prompt cache (main)` line to `/usage`: share of input served from cache, misses and their likely cause, warm/cold. Main conversation only. | Verified (version-dependent) |
| What fills the context | `/context` shows current context usage as a grid, with suggestions for heavy tools and memory files. | Verified |
| Fresh start | `/clear` starts a new conversation with empty context and keeps project memory; `/resume` returns to an earlier one; `/rename` labels it first. | Verified |
| Compaction | `/compact <instructions>` summarizes and accepts focus instructions; a "Compact instructions" section in `CLAUDE.md` customizes it. Compacting is itself a large request. After compaction Claude Code re-reads up to five recently used files. | Verified |
| Side questions | `/btw <question>` asks about the session without adding to the conversation. | Verified |
| Rewind | `/rewind` restores conversation and/or code to a checkpoint. | Verified |
| Project memory | `CLAUDE.md` loads every session; docs suggest under 200 lines per file. `@path` imports load other files alongside it. `.claude/rules/` can hold topic files, optionally scoped to paths. Skills load on demand, so workflow-specific instructions belong in skills. | Verified |
| Keeping files out | No `.claudeignore` file appears in the docs. To block reads, add `Read(...)` deny rules under `permissions.deny` in a settings file (project: `.claude/settings.json`; gitignore-style patterns; a deny rule such as `Read(node_modules/**)` matches that folder at any depth). The docs say Grep and Glob honour them on a best-effort basis. `respectGitignore` only affects the `@` file picker. Snippet below. | Verified (`.claudeignore`: not a documented feature) |
| Prompt cache basics | Requests are cached by exact prefix match; stable content (system prompt, tools, project memory) is placed first. | Verified |
| Cache breakers | Switching model, changing effort level, turning on fast mode, connecting or removing an MCP server (when tool search is off), enabling/disabling a plugin, denying a whole tool, compaction, many accumulated images, upgrading Claude Code. | Verified |
| Not cache breakers | Editing a source file already read; editing `CLAUDE.md` mid-session (it is reloaded only on `/clear`, `/compact` or restart); `/rewind`; `/recap`. | Verified |
| Cache lifetime | Five-minute or one-hour TTL depending on plan and request type; the first message after a longer idle gap re-processes the full context. | Verified |
| Subagents | Delegating tests, docs fetching or log processing keeps verbose output in the subagent's context; only a summary returns. Subagents can use a smaller model (`model: haiku` in the subagent config). | Verified |
| Output filtering hooks | A `PreToolUse` hook can rewrite a Bash command (for example append a filter to test commands) before it runs; the costs page has a worked example. | Verified |
| MCP overhead | MCP tool definitions are deferred by default (tool search); CLI tools such as `gh` add no per-tool listing; `/mcp` disables unused servers. | Verified |
| Thinking/effort | `/effort` adjusts reasoning effort; `MAX_THINKING_TOKENS` applies only to models with a fixed thinking budget. | Verified |
| Long-term analysis | `/insights` writes a report about recent sessions (it consumes usage itself). | Verified |

Deny-rule snippet (shape from the settings and permissions docs; adapt the paths):

```json
{
  "permissions": {
    "deny": [
      "Read(./frontend/package-lock.json)",
      "Read(node_modules/**)",
      "Read(./dist/**)",
      "Read(./.env)",
      "Read(./.env.*)"
    ]
  }
}
```

For the `PreToolUse` hook that filters test output, copy the current example from the [costs page](https://code.claude.com/docs/en/costs) ("Offload processing to hooks and skills") rather than from memory; it shows the settings entry and the script.

## Cursor

Source: [Ignore file](https://cursor.com/docs/reference/ignore-file).

| Topic | What the docs say | Status |
|---|---|---|
| `.cursorignore` | Root-level file, gitignore syntax; blocks ignored files from Agent, Tab and `@` mentions. The terminal and MCP tools used by Agent are not blocked by it. | Verified |
| Default ignores | Files in `.gitignore` plus a built-in list (lock files, `node_modules/`, `.next/`, images, archives, etc.) are ignored by default. | Verified |
| Token/usage views, compaction, subagents | Not checked for this pack. | Unverified |

## Gemini CLI

Source: [Ignoring files](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-ignore.md).

| Topic | What the docs say | Status |
|---|---|---|
| `.geminiignore` | Root-level file, gitignore-like patterns; tools that support it (such as `@` file sharing) exclude matching paths. Restart the session after changing it. | Verified |
| Usage views, compaction, subagents | Not checked for this pack. | Unverified |

## Codex CLI and others

Not checked for this pack. Before relying on an ignore file, usage command or compaction feature, open the tool's current official docs and confirm it. A file that the tool does not read (for example creating `.claudeignore` for Claude Code) gives a false sense of protection; use the mechanism the docs name.
