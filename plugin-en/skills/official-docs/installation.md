# Installing Firecrawl for `official-docs`

A guide for the person, not for the agent. The agent hands over these steps and
runs none of them for the person: the login and the key are theirs.

Without Firecrawl the skill keeps working and says when an answer was not checked
against the docs. Installing it makes that check possible.

## Before

- **Node.js 22 or newer** (`node --version`). That is the minimum the CLI requires.
- **An API key.** Agree with your team which of the two to use:
  - **A team account, one key per person.** Recommended. Each key can have its
    own cap (step 3), and revoking one person's key does not take down the others.
  - **A personal account.** Fine for trying it out. The free plan gives 1,000
    credits per month per account.

## 1. Install and log in

In PowerShell or the terminal, **outside** `C:\Windows\System32`:

```bash
npx -y firecrawl-cli@latest init --browser --skip-skills
```

- `--browser` logs in through the browser, so the key never passes through the
  terminal.
- `--skip-skills` leaves out the 28 skills Firecrawl installs by default.
  `official-docs` already brings what the team uses. The 28 would add their
  descriptions to every conversation and compete with it for the trigger.

Prefer pasting the key? Run `firecrawl login --method manual` and paste it when
asked. **Do not pass the key with `-k` on the command line**: it stays in the
terminal history.

## 2. Check it

```bash
firecrawl --status
```

Expected: `Authenticated` and the credit balance. It spends no credit.

## 3. Put a cap on the key

At `firecrawl.dev/app/api-keys`, in the key's menu: **Set limit**. A monthly cap
(e.g. 300 credits) keeps one long task from eating the whole team's quota.

## 4. In Cowork and Claude Desktop

The agent only reaches the CLI through a tool that runs commands on your machine.
Today that is **Desktop Commander**. Without it connected, the agent works in an
isolated environment where Firecrawl does not exist, and the skill falls back to
"without Firecrawl" mode.

In **Claude Code** there is nothing to do: it already runs on your machine.

## 5. In projects

Add to each repository's `.gitignore`:

```
.firecrawl/
```

That is where the CLI writes when it scrapes several URLs at once.

## What to leave out

- **`firecrawl setup defaults` and `firecrawl make default`.** They make Firecrawl
  the agent's default page reader. Every page it opens starts spending credit,
  including the ones that do not need it. If you already ran it, undo it:
  `firecrawl setup defaults --undo`.
- **`firecrawl env`.** It writes the key to a `.env` in the current folder, and
  that file ends up committed sooner or later.

## Already installed with `init --all`?

The 28 skills live in `~/.claude/skills/` and `~/.agents/skills/`, in the folders
that start with `firecrawl`. To remove them, check the list and delete:

```powershell
Get-ChildItem "$env:USERPROFILE\.claude\skills", "$env:USERPROFILE\.agents\skills" -Directory -Filter "firecrawl*"
# Checked? Then:
Get-ChildItem "$env:USERPROFILE\.claude\skills", "$env:USERPROFILE\.agents\skills" -Directory -Filter "firecrawl*" | Remove-Item -Recurse
```

The CLI stays installed. Only the skills go.

## The key leaked

Pasted in a chat, committed, typed in the terminal with `-k`: treat it as leaked.

1. Revoke it at `firecrawl.dev/app/api-keys` and generate another.
2. Replace the local credential:

   ```bash
   firecrawl logout
   firecrawl login --browser
   ```

3. If it went through the terminal, clean the history. In PowerShell the file is at:

   ```powershell
   (Get-PSReadLineOption).HistorySavePath
   ```

   Open it, delete the line with the key, save.
4. If it was committed, deleting it in the next commit is not enough: git history
   keeps it. The revocation in step 1 is what solves it.
