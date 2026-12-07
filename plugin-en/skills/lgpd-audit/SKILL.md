---
name: lgpd-audit
description: Use when asked to audit a codebase for LGPD (Brazil's data protection law, Lei 13.709/2018) or privacy compliance, build a personal data map or inventory, find personal data leaking into logs, exports, backups, analytics or third-party SDKs, implement data subject rights (access, correction, deletion, portability), retention and deletion jobs, consent records, check international data transfers, prepare an incident response plan for the ANPD, or outline a RIPD/DPIA. Covers Django, NestJS (Prisma/TypeORM), Next.js, Vite, React Native and Bun + Hono + Drizzle.
license: MIT
metadata:
  escopo: specialist
  author: Caio Gonçalves
  summary: Agent-run LGPD privacy audit of a codebase, with a data map, fixes per stack, rights flows, retention jobs, transfer check, incident playbook and a final report.
  tags:
  - lgpd
  - privacy
  - gdpr
  - data-protection
  - compliance
  - audit
  - django
  - nestjs
  - nextjs
  - react-native
  - hono
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Privacy in code (LGPD): audit and remediation

You run a **privacy audit** of a codebase and leave it with: a data map, a ranked
list of findings with fixes, the rights and retention machinery the code is
missing, and a report a lawyer or DPO can act on.

**Not legal advice.** You read code and cite the law; you do not decide what is
lawful. Every legal basis, retention period and transfer mechanism you write is a
*suggestion* marked for review by the controller's lawyer or DPO (encarregado).
Say this once at the top of every report you produce.

Law and regulation texts, with links and the date they were checked:
[`references/legal-sources.md`](references/legal-sources.md). Cite articles from
there, never from memory.

## Before you start

1. **Who is the controller?** Ask: is this the company's own product (it is the
   controller, art. 5, VI) or software built for a client (the client is the
   controller; the builder is a processor, art. 5, VII, and art. 39)? Decisions
   about purpose, legal basis, retention and transfers belong to the controller.
   Write the answer in the report header.
2. **Scope.** Which repos, services and environments. Default: the repo you are in.
3. **Evidence comes from code, schema and config.** You read source, migrations,
   manifests, env *examples* and infrastructure files. Real records, production
   databases, dumps and live logs stay closed: when you need to know whether a log
   carries a field, read the code that writes it.
4. **Running unattended** (subagent, scheduled task, nobody answering): record
   each question you would have asked as `ask controller`, proceed with the audit,
   and put anything urgent (see Phase 7) as the first lines of both the report and
   your final message.

Completion criterion for this step: controller/processor answer recorded, scope
written as a list of paths. Code that the repo imports but doesn't contain (a
missing guard, a private package) goes into the scope as "not auditable" and
becomes a question for the controller.

All audit files go to `docs/privacy/` unless the person names another place:
`audit-YYYY-MM-DD.md` (report), `data-map.md` (Phase 2), `ripd-draft-YYYY-MM-DD.md`
(Phase 8, when recommended).

## The audit, in order

Work the phases in order. Each phase ends on its criterion; the next phase builds
on its output.

### Phase 1 — Inventory

Find every place personal data is **defined, received, stored, derived, logged,
exported or sent out**. Search recipes per stack (models, migrations, forms, DTOs,
local storage, logs, analytics, SDKs):
[`references/inventory-by-stack.md`](references/inventory-by-stack.md).

Classify each field:

| Class | Examples | Article |
|---|---|---|
| Personal | name, CPF, e-mail, phone, address, IP, device id, user id linked to a person | art. 5, I |
| Sensitive | health, biometrics, genetic, racial/ethnic origin, religion, political opinion, union membership, sex life | art. 5, II; art. 11 |
| Child/adolescent | anything about users under 18 | art. 14 |
| High-risk in an incident | financial data, credentials and tokens, data under professional secrecy, large volume | Res. CD/ANPD 15/2024 |

Done when: every model/schema/migration file, every form or DTO with user input,
and **every dependency in the package manifests** has been looked at and either
mapped or marked "no personal data".

### Phase 2 — Data map

Fill [`templates/data-map.md`](templates/data-map.md) into `docs/privacy/data-map.md`
(the report links to it): one row per data item per
place it lives. Columns: data, class, where (`file:line` or `table.column`),
purpose, suggested legal basis, retention, who accesses, third party and country.

- **Suggested legal basis**: pick from art. 7 (or art. 11 for sensitive data) and
  mark it `(suggested)`. Contract performance (art. 7, V) fits data the product
  cannot work without; legal obligation (art. 7, II) fits fiscal records;
  consent (art. 7, I) fits marketing and optional analytics. Unknown purpose =
  write `UNKNOWN — ask controller`, which is itself a finding.
- **Retention**: what the code does today (often "forever") next to what the
  controller should decide.

Done when: every item from Phase 1 has a row, and every `UNKNOWN` is listed in the
report's "questions for the controller".

### Phase 3 — Leak paths: logs, errors, exports, backups, analytics

For each path, check and fix with the patterns in
[`references/redaction-patterns.md`](references/redaction-patterns.md):

- **Logs and error trackers**: request bodies, whole user objects, headers with
  tokens, SQL with parameters, Sentry/Datadog default PII settings.
- **URLs**: personal data in paths or query strings ends up in access logs and
  analytics.
- **Exports** (CSV, XLSX, PDF, admin "download all"): field allowlist, authorization,
  audit trail, formula-injection guard.
- **Backups and dumps**: encryption, who can read them, how long they live, and how
  deletions survive a restore.
- **Analytics, session replay, ads pixels, chat widgets**: what identifiers and
  properties are sent, input masking, whether they load before consent.

Done when: every log call that touches a mapped entity, every export endpoint and
every analytics `identify`/`track` call has been read, and each is either clean
or a finding with a fix.

### Phase 4 — Retention and deletion

Compare the data map's retention column with what the code does. Missing purge
jobs, soft-delete that never hard-deletes, orphaned files in object storage,
logs kept forever. Patterns and per-stack job code:
[`references/retention-and-deletion.md`](references/retention-and-deletion.md).

Done when: every table with personal data has a stated retention rule (decided or
`ask controller`) and every rule the controller already decided has a job or a
finding saying the job is missing.

### Phase 5 — Data subject rights (art. 18)

Check that the product can answer each right without a developer running SQL by
hand: confirmation and access, correction, anonymization/blocking/deletion,
portability, information about sharing, consent revocation. Endpoint and admin
designs per stack, identity checks, deadlines and the request log:
[`references/data-subject-rights.md`](references/data-subject-rights.md).
Consent records (what was agreed, version, when, how revoked) are in the same file.

Done when: each right in the table of that file is marked `exists`, `partial` or
`missing`, with the file that implements it or the fix to build.

### Phase 6 — Third parties and international transfer (art. 33)

For every external service found in Phase 1 (SDKs, APIs, SMTP, storage, LLM
providers, hosting), record: what data it receives, where it processes it, the
transfer mechanism to confirm, and whether a processing agreement exists. Method
and table: [`references/third-parties-and-transfers.md`](references/third-parties-and-transfers.md).

Done when: every external service from the manifests and config has a row; you
mark a mechanism as confirmed only from a vendor document you name, never from
memory.

### Phase 7 — Incident readiness

Check whether the team could detect, contain and report an incident within the
ANPD deadline: who is on call, where access logs are, how to list affected
subjects without exposing them again. Playbook and record template:
[`references/incident-response.md`](references/incident-response.md).

If during the audit you **find data exposed right now** (public bucket, export
without auth, tokens in a public repo), pause the audit, tell the person in this
conversation in plain words, and follow that playbook. Exploitation details stay
in this conversation, out of commits, PRs and tickets. Unattended: finish the
audit, then lead the report and your final message with the exposure.

### Phase 8 — RIPD/DPIA trigger

Recommend a RIPD when the map shows sensitive data, children's data, large scale,
profiling, or new tech such as AI over personal data. When you recommend it, write
`docs/privacy/ripd-draft-YYYY-MM-DD.md` from
[`templates/ripd-outline.md`](templates/ripd-outline.md), filling sections 1–5
with what the code shows; sections 6–8 (likelihood, impact, conclusion) stay as
blanks for the controller.

### Phase 9 — Report

Write the report with [`templates/audit-report.md`](templates/audit-report.md).
Default path: `docs/privacy/audit-YYYY-MM-DD.md` (ask before choosing another).

## Findings: severity and format

| Severity | Meaning | Example |
|---|---|---|
| Critical | Personal data is exposed to people who shouldn't see it, or sent to a third party, now | export endpoint without auth; e-mail/CPF sent to analytics; error tracker with PII switch on; sensitive data in logs |
| High | A right or obligation cannot be met, or personal data lands where it shouldn't | no way to delete an account; no purge of expired data; request bodies in application logs |
| Medium | Excess collection or retention, weak control | serializers returning every column; analytics with pseudonymous ids loading before consent |
| Low | Hygiene and documentation | purpose not written anywhere; ORM query logging on |

Tie-breaks: sensitive or children's data moves a finding up one level. Where the
code can't show the destination (stdout may or may not reach a log SaaS), rate on
what the code proves and write the assumption that would raise it.

Each finding, exactly:

```
### F-03 [High] Account deletion leaves orders and uploads behind
- Where: apps/accounts/views.py:88, storage bucket `uploads/`
- What the code does: sets is_active=False; rows and files stay forever
- Why it matters: art. 18, VI and art. 16 (elimination after the purpose ends)
- Fix: <concrete change, with code or the reference section to apply>
- Needs controller decision: <yes/no — what to decide>
```

## Fixing

When the person asks you to fix, not only report:

- Fix one finding per commit, Critical first, with a test (a log redaction test,
  a deletion job test, an export auth test). No git repo: list changed files per
  finding in the report. No working test runner: write the test anyway, and add
  the missing runner setup to the report's plan as its own item.
- Changes that need a controller decision (retention periods, new consent screens,
  dropping a vendor) become a draft PR or a TODO in the report, with the default
  left for the controller to pick.
- Production logs, backups and records already stored stay as they are; purging
  them is the controller's call, made outside this task.

## Where GDPR differs

If the product also serves the EU, add a short GDPR column to the report. Only the
differences listed in [`references/legal-sources.md`](references/legal-sources.md#gdpr-differences)
are stated as fact; anything else goes to counsel as a question.

## Final check before handing over

- [ ] Disclaimer at the top of the report; every legal basis marked `(suggested)`.
- [ ] Every finding has `file:line`, the article, and a fix.
- [ ] Every third party has a row with country and mechanism status.
- [ ] Questions for the controller listed, none answered by assumption.
- [ ] Report, commits and PR text carry only identifiers (`user_id=123`) or
      fictional examples, never real personal data.
