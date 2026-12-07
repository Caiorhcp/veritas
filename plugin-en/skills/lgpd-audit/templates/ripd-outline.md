# RIPD (data protection impact report) — draft outline

> Draft prepared from code by an AI agent. The controller owns the RIPD, its risk
> judgments and conclusions; involve the encarregado (DPO) and counsel. Minimum
> content per art. 38, sole paragraph: description of data types, methodology for
> collection and for security, and the controller's analysis of measures,
> safeguards and risk mitigation. ANPD Q&A: see `references/legal-sources.md`.

## 1. Identification
- Controller, encarregado, processors involved.
- Processing operation(s) covered: <name, e.g. "clinical notes with AI summaries">.
- Date, version, who prepared, who approved.

## 2. Why a RIPD
Criteria found in the code: <sensitive data | children/adolescents | large scale |
profiling or automated decisions | new technology (AI) | monitoring | data
combined from several sources>.

## 3. Description of the processing
- Data types and classes (from the data map, with table/field references).
- Subjects: who, how many (order of magnitude).
- Collection: channels and forms (`file:line`).
- Flow: diagram or list from collection → storage → use → sharing → deletion.
- Third parties and countries (from the transfer table).
- Retention per data type.

## 4. Necessity and proportionality
- Purpose per data item and the suggested legal basis.
- Data that could be dropped, aggregated or pseudonymized.
- How subjects are informed and how they exercise rights (art. 18 flows).

## 5. Security measures (methodology)
- Access control, encryption at rest/in transit, logging/audit, backups,
  segregation of environments, key management, secure development practices.
- Evidence: config files, code paths.

## 6. Risks to subjects
| Risk | Source in the processing | Likelihood | Impact | Existing control | Residual |
|---|---|---|---|---|---|
| Unauthorized access to health notes | admin export | (controller) | (controller) | role check | |

## 7. Measures and action plan
| Measure | Risk addressed | Owner | Due |
|---|---|---|---|

## 8. Conclusion and approval
Controller's conclusion; encarregado's opinion; review date (revisit after
significant changes to the processing).
