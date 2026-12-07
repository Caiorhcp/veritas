# Privacy in code (LGPD)

An agent skill that runs a privacy audit of a codebase against Brazil's LGPD
(Lei 13.709/2018) and ANPD regulations, and helps fix what it finds.

**Not legal advice.** The skill reads code and points to the rules; legal bases,
retention periods and transfer mechanisms it writes are suggestions for your
lawyer or DPO (encarregado) to confirm.

## What you get

- A **data map**: every personal data item, where it lives (`file:line`,
  `table.column`), suggested legal basis, retention, who accesses it, third
  parties and countries.
- **Findings** ranked Critical/High/Medium/Low, each with location, article and fix.
- Fix patterns per stack (Django, NestJS + Prisma/TypeORM, Next.js, Vite, React
  Native, Bun + Hono + Drizzle): log redaction, export hardening, retention jobs,
  data subject rights endpoints, consent records.
- International transfer check (art. 33, Res. CD/ANPD 19/2024) per vendor.
- Incident response playbook (Res. CD/ANPD 15/2024: 3 business days) and record
  template.
- RIPD/DPIA outline and a final report template.

## Install

Copy the `veritas-en:lgpd-audit` folder into your agent's skills folder (for Claude
Code: `~/.claude/skills/` or `.claude/skills/` in the project). Any agent that
reads `SKILL.md` files can use it.

## Example prompts

- "Run an LGPD audit of this repo and write the report to docs/privacy."
- "Build the personal data map for this NestJS API."
- "We log request bodies in production. Find every leak and fix it."
- "Add a 'download my data' and 'delete my account' flow that meets art. 18."
- "Which of our SDKs send personal data outside Brazil?"

## What it does not do

- Decide what is lawful, sign off on legal bases or replace counsel.
- Read production databases, dumps or live logs: it works from code and config.
- Report incidents to the ANPD or contact anyone on your behalf.

Sources were checked on 2026-11-30; laws and ANPD rules change, so the skill links
to the official texts for re-checking.

MIT License © 2026 Caio Gonçalves.
