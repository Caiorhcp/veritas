# Privacy audit (LGPD) — <product> — <YYYY-MM-DD>

> **Not legal advice.** This report was produced by an AI agent reading source
> code and configuration. It cites Lei 13.709/2018 and ANPD regulations to point
> at the relevant rules; every legal basis, retention period and transfer
> mechanism is a suggestion for review by the controller's lawyer or DPO
> (encarregado). It reflects the code at commit `<sha>`.

## 1. Context

- Controller: <who> · Role of the team that owns this code: <controller / processor>
- Scope: <repos, services, paths> · Out of scope: <what and why>
- Stacks: <Django / NestJS + Prisma / Next.js / …>
- Sources checked on: <date> (law and ANPD links in the annex)

## 2. Summary

| Severity | Count | Top items |
|---|---|---|
| Critical | n | F-01 … |
| High | n | |
| Medium | n | |
| Low | n | |

Three sentences: the biggest risk, what is already good, what to do first.

## 3. Data map

Full map: [`data-map.md`](data-map.md). Totals: <n> data items,
<n> sensitive, <n> third parties, <n> outside Brazil.

## 4. Findings

(One block per finding, highest severity first.)

### F-01 [Critical] <title>
- Where: `<file:line>`
- What the code does: <fact>
- Why it matters: <article / regulation>
- Fix: <concrete change; code or reference section>
- Needs controller decision: <yes/no — what>
- Status: open / fixed in `<commit>`

## 5. Data subject rights

| Right | Status | Where / fix |
|---|---|---|
| Confirmation and access (art. 18, I–II; art. 19) | | |
| Correction (III) | | |
| Anonymization/blocking/deletion (IV, VI) | | |
| Portability (V) | | |
| Sharing information (VII) | | |
| Consent information and revocation (VIII, IX) | | |
| Review of automated decisions (art. 20) | | |

## 6. Retention

(Table from `retention-and-deletion.md`.)

## 7. Third parties and international transfer

(Table from `third-parties-and-transfers.md`.)

## 8. Incident readiness

(Table from `incident-response.md`, with gaps.)

## 9. RIPD

Recommended: yes/no, because <criteria found>. Draft: <path>.

## 10. Questions for the controller

1. …

## 11. Plan

| Order | Item | Findings | Effort | Owner |
|---|---|---|---|---|
| 1 | Stop the leak | F-01 | S | |

## Annex: sources

Links from `references/legal-sources.md`, with the date checked.
