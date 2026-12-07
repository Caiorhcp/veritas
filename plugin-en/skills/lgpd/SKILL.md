---
name: lgpd
description: Personal data protection (Brazil's LGPD) in code and in the agent's own work. Use when touching code that handles personal data (name, CPF, email, phone, address, health, children's data, financial data, password or token); when writing a log, export, report, CSV, backup or third-party integration; when creating a model or table with personal data; when you find exposed data, an open endpoint or a suspected leak; or when asked about LGPD, privacy, anonymization, data subject rights or test data.
metadata:
  escopo: geral
  stacks: [todas]
  upstream:
    - url: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
      registry: interno
  versao_verificada: "1.0"
---

# LGPD — personal data in code and in the agent's work

Applies in any stack and in any mode of `veritas-en:existing-project`.
LGPD is not architecture: in keep mode you do not rewrite the system, but
everything **you** write or change follows this skill.

LGPD is Brazil's General Data Protection Law (Lei 13.709/2018). You are not a
lawyer. A legal question ("is this allowed?", "will we be fined?") gets the
fact from the law, with the article, and the advice to consult legal counsel.
Articles and deadlines in [`reference.md`](reference.md).

## Who decides

In most projects built for a client, the company that develops is the
**processor** (art. 5, VII): it handles the data on behalf of the client, who is
the **controller**. Purpose, legal basis, retention period and notifying the
ANPD (the Brazilian data protection authority) are the controller's decisions.
When the task needs one of them (collecting a new field, keeping data longer,
sending it to a third party), **ask**, and do not decide for the client.

## Classify the data before touching it

| Class | Examples | What changes |
|---|---|---|
| **Personal** (art. 5, I) | name, CPF (Brazilian taxpayer ID), email, phone, address, IP, user id | the "Always" rules |
| **Sensitive** (art. 5, II) | health (test, appointment, diagnosis, prescription), biometrics, racial origin, religion, sex life, genetic | + encryption and an access trail |
| **High risk in an incident** (ANPD Resolution CD/ANPD 15/2024, art. 5) | children, teenagers or elderly people; financial; password, token, session; professional secrecy; large volume | + the least exposure possible |

Children's or teenagers' data (art. 14, and the Digital ECA, Lei 15.211/2025):
**stop and ask** before collecting it or changing how it is handled.

## Always: the data does not leave

Rules for your own behaviour, in any task:

- **Real data never goes outside the system:** a prompt to an external tool
  (Firecrawl, web search), a card comment or description, a PR, a commit, an
  issue, a report, a chat message. Use the internal identifier
  (`customer_id=4821`) or a fictitious example.
- **Production data does not leave production.** No dump on a laptop, no copy
  of the database to staging, no spreadsheet exported for testing. If the task
  asks for it, refuse and offer the alternatives: fictitious data (Faker
  `pt_BR`, a generated CPF) or an anonymized copy. Anonymization runs **inside**
  production, before the copy leaves: real data never passes through anyone's
  machine.
- **You do not read** `.env`, dumps, backups or exports with real data, nor query
  the production database. Need an example of the format? Ask for a fictitious one.

## Always: in the code you write

**Logs.** Never personal data: not the field (`cpf`, `email`, `phone`), not the
whole object, not the request body (`request.data`, `request.POST`,
`req.body`). Log the internal identifier. Error messages that go up to Sentry
and the like follow the same rule.

**URLs.** Personal data does not go in a query string or a path
(`?cpf=`, `/customers/12345678900`): URLs are recorded in server logs, proxies,
browser history and analytics. A search by CPF or email is a `POST` with the
data in the body.

**The API returns the minimum** (art. 6, III, necessity). Serializers, DTOs and
responses list their fields, never `fields = "__all__"` or the spread model.
A new field on the model does not show up in the API without someone deciding it.

**Access.** An endpoint, screen, export or report with personal data requires
login **and** role permission, and checks that the object belongs to whoever
asks (without that, changing the id in the URL shows someone else's customer).
Exports and CSVs count as endpoints: they are the most common leak path.

**Collection.** A field comes in only with a purpose. A new field with personal
data: ask what it is for and how long it stays, before creating the migration.

**Sensitive data.** Encryption at rest (in the field or on disk, the way the
project already does it) and an access trail: who saw it, when, which record.
Sensitive data does not become an analytics or marketing filter.

**Third parties.** Send an external service (payment, email, push, storage,
LLM, analytics) only the field it needs. A new third party receiving personal
data: say so, because it becomes a sub-processor, and if its server is outside
Brazil it is an international transfer (art. 33).

**Tools that store what the agent reads.** Persistent memory across sessions is
not adopted by the house (claude-mem, or Headroom's memory): it records tool
output, summarizes it with AI and re-injects it, and the default path sends that
outside. Headroom is standard because it compresses on the machine; its cache
stays local, like Claude Code's own transcripts, and that is why production data
must not reach a developer's machine. Details in `docs/FERRAMENTAS.md` (in
Portuguese); `/veritas-en:environment` checks it.

**Deletion.** A data subject's deletion request is not an automatic `DELETE`:
some data the law requires keeping (art. 16, tax, medical). Ask the controller
for the rule; the default is to anonymize what does not need to stay.

**Tests and seeds.** Always fictitious data. Never a real person's CPF, email or
phone, not even "just to test".

## Found something exposed: it is an incident

An endpoint with personal data and no login, data in a log, a public bucket or
file, a credential in the repository, an export anyone can download: **stop and
follow [`incident.md`](incident.md)**. In short: you do not send anything to
anyone and you do not fix it on your own. You tell the person they need to reach
the project owner, and you block the PR.

In keep mode this is not "observed, out of scope": exposure happening right now
does not wait for the next remodel.

## Automatic checks

Two gates that run in the project's CI: secrets in commits (gitleaks) and
personal data in logs or URLs (the house Semgrep rules). Ready configuration and
how to install it in [`automation.md`](automation.md). In keep mode this is a new
tool in the project: ask before adding it.

## Outside this skill

A compliance program (data map, ROPA, DPIA/RIPD, privacy policy, DPAs with
processors, a data subject rights channel, a DPO): use `lgpd-skills` (third
party, MIT), installed from the original. See `docs/FERRAMENTAS.md` in the
Veritas repository.

For a full privacy audit of a codebase, use `veritas-en:lgpd-audit`.

## Origin

Veritas skill bank, skill `lgpd`. Created on 2026-09-23. Articles read in the
consolidated text of Lei 13.709/2018 on the Planalto site (with the wording of
Lei 15.352/2026) and in ANPD Resolution CD/ANPD 15/2024. House decision: outside
production, only fictitious data or an anonymized copy generated inside
production.

Corrections go through a PR to the repository, not by editing the local copy.
