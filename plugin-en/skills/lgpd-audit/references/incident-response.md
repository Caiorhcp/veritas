# Incident response playbook

Part of `veritas-en:lgpd-audit`, Phase 7. Two uses: (a) audit whether the team is ready,
(b) guide the person when the audit finds data exposed right now. Deadlines and
contents come from Res. CD/ANPD nº 15/2024 and the ANPD incident page (links in
`legal-sources.md`). The duty to report is the **controller's** (art. 48); a
processor informs the controller without undue delay.

## If you find an exposure during the audit

1. **Confirm minimally.** Enough to know it is real (the route answers without
   auth; the bucket lists). Read no more records than needed to confirm; download
   nothing.
2. **Tell the person now**, in this conversation, in plain words: what is exposed
   (category, not contents), since when it seems to exist, and that the clock for
   the controller may be running (3 business days to the ANPD and to subjects once
   the incident is known and may cause relevant risk).
3. **Keep the details here.** Commits, PR titles, tickets and chat channels get a
   neutral description ("require auth on report export"); the exploitation path
   stays out of them.
4. **Containment is the controller's call.** Offer the fix (patch ready on a
   branch); applying it to production, rotating keys and taking files down happen
   when the responsible person says so.
5. **Preserve evidence.** Logs, files and history stay untouched; the
   investigation needs them.

## Readiness audit (check each, report gaps as findings)

| Capability | What to look for in the repo/config | Gap example |
|---|---|---|
| Detect | access logs on sensitive endpoints, alerting on auth failures and bulk reads, audit log on admin and exports | exports leave no trace |
| Scope | ability to answer "which subjects, which fields, which period" from logs without reading the data itself | logs have no user id, only IPs |
| Contain | feature flags or kill switches for exports and integrations; key rotation documented | Stripe/LLM keys in code, no rotation steps |
| Notify | template for ANPD and subjects; contact list (encarregado, counsel, hosting); channel to reach users (e-mail, in-app) | nobody knows who files on SEI!ANPD |
| Record | incident register kept for 5 years, including incidents not reported | no register |

## Timeline the controller follows

| When | What |
|---|---|
| Hour 0 | Incident known. Start the record (template below). Assemble: tech lead, encarregado, counsel. |
| Day 0–1 | Contain. Scope: categories of data, subjects, period. Risk assessment: sensitive data, children/adolescents/elderly, financial, credentials, secrecy, large scale weigh toward "relevant risk". |
| ≤ 3 business days | If relevant risk or harm: report to the ANPD via SEI!ANPD (process "ANPD – Comunicados de Incidentes…", preliminary or complete form) **and** notify subjects. Specific legislation may set another deadline. |
| ≤ 20 business days after the report | Complement a preliminary report, with justification, as an "intercorrente" filing in the same process. |
| Always | Keep the record for at least 5 years, reported or not. |

The ANPD notes that notifying only the agency does not fulfil art. 48: subjects
must be notified too when there is relevant risk or harm.

## Notice to subjects: minimum content (art. 9 of Res. 15/2024)

Plain language, direct and individual when the subject can be identified, through
the channel already used with them. It must contain:

1. Nature and categories of personal data affected.
2. Technical and security measures used to protect the data.
3. Risks and possible impacts on the subject.
4. Reasons for delay, if past the deadline.
5. Measures taken or planned to reverse or mitigate effects.
6. Date the incident became known.
7. Contact for information and, when applicable, the encarregado's contact.

Draft (adapt with counsel):

```
Subject: Security incident involving your data at <Product>

On <date we learned>, we identified <what happened, one sentence>. The data
involved: <categories: e-mail address and order history; no passwords or card
numbers>. We protected this data with <measures>. The possible risk for you is
<e.g. targeted phishing e-mails>. What we did: <containment>. What you can do:
<concrete steps>. Questions: <contact>; our data protection officer: <contact>.
```

## Incident record template

Use `templates/incident-record.md`. Never include the affected people's data in
the record: counts and categories only.

## Engineering follow-up after containment

- Root cause fix with a regression test.
- Search for the same pattern elsewhere (same missing guard on other routes).
- Rotate every credential that could have been read.
- Review log retention: logs needed for the investigation are kept on hold;
  logs that themselves leaked data are handled as the controller decides.
