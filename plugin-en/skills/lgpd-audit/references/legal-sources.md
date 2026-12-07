# Legal sources

Part of `veritas-en:lgpd-audit`. One-line paraphrases so you cite the right provision;
the text that binds is the official one at the link. Checked on **2026-11-30**.
Laws change (Lei 15.352/2026 recently turned the ANPD into a regulatory agency and
amended parts of the LGPD), so when a finding hinges on exact wording, open the
link and quote it.

## Official texts

| Text | Link |
|---|---|
| LGPD, Lei 13.709/2018, consolidated text (Planalto) | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm |
| Lei 15.352/2026 (ANPD as agency; amendments) | https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/Lei/L15352.htm |
| Res. CD/ANPD nº 15/2024, security incident reporting | https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024 |
| ANPD page on incident reporting (procedure, deadlines, FAQ) | https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis |
| Res. CD/ANPD nº 19/2024, international transfer regulation | https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-19-de-23-de-agosto-de-2024-580095396 |
| ANPD page on international transfer (mechanisms, adequacy list) | https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados |
| Lei 13.787/2018, digital patient records (art. 6: minimum 20 years) | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm |
| ANPD Q&A on RIPD (impact report) | https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/relatorio-de-impacto-a-protecao-de-dados-pessoais-ripd |

## LGPD articles used by this skill

| Article | Paraphrase | Used in |
|---|---|---|
| 5, I / II | personal data; sensitive personal data (health, biometrics, genetic, origin, religion, politics, union, sex life) | inventory |
| 5, VI / VII / VIII | controller decides; processor acts on its behalf; encarregado (DPO) is the channel to subjects and the ANPD | roles |
| 6 | principles, including purpose, necessity (minimum data), transparency, security, prevention, accountability | findings |
| 7 | ten legal bases for personal data (consent, legal obligation, public policy, research, contract, exercise of rights, protection of life, health protection, legitimate interest, credit protection) | data map |
| 8, § 2 / § 4 / § 5 | controller bears the burden of proving consent; generic authorizations are void; consent can be revoked at any time, free and easy | consent records |
| 11 | legal bases for sensitive data (narrower list); § 4 restricts sharing health data for economic advantage | data map, transfers |
| 12 | anonymized data is not personal data, unless the anonymization can be reversed with reasonable effort | retention |
| 14 | children and adolescents: best interest; children's data needs specific consent from a parent or guardian | inventory |
| 15 / 16 | when processing ends; data must be eliminated, with exceptions (legal obligation, research, transfer to a third party within the law, controller's exclusive use when anonymized) | retention |
| 18, I–IX | subject rights: confirmation, access, correction, anonymization/blocking/deletion of unnecessary data, portability, deletion of consent-based data, information on sharing, information on refusing consent, revocation | rights |
| 18, § 6 | the controller must tell those it shared data with about corrections, deletions, anonymization or blocking, so they repeat it | rights |
| 19 | access: simplified format immediately, or a full declaration within **15 days** of the request; § 3 full electronic copy when based on consent or contract | rights |
| 20 | review of decisions taken solely by automated processing | rights |
| 33 | international transfer only in the listed cases (adequacy, safeguards such as standard clauses, specific consent, contract performance, among others) | transfers |
| 37 | controller and processor keep records of processing operations | data map |
| 38 | ANPD may require a RIPD; minimum content: data types, collection and security methodology, controller's analysis of safeguards | RIPD |
| 39 | processor follows the controller's instructions | roles |
| 46 | technical and administrative security measures; § 2 from the design phase | findings |
| 48 | controller reports to the ANPD and to subjects incidents that may cause relevant risk or harm; § 1 lists minimum content | incidents |

## Res. CD/ANPD nº 15/2024 (incidents)

Confirmed on the ANPD page above (2026-11-30):

- Report to the ANPD **and** to affected subjects within **3 business days**
  (arts. 6 and 9), unless specific legislation sets another deadline. The ANPD
  page frames reporting as due when the incident is confirmed, involves personal
  data and may cause relevant risk or harm.
- When information is incomplete, a **preliminary** report can be filed and
  completed within **20 business days** from the report, with justification.
- Filing is done by the encarregado or a legal representative through
  **SEI!ANPD** (process type "ANPD – Comunicados de Incidentes…"); complements go
  as "peticionamento intercorrente" in the same process.
- Notice to subjects (art. 9): plain language, direct and individual when
  possible, with at least: nature and categories of data affected; technical and
  security measures used; risks and possible impacts; reasons for any delay;
  measures taken or planned; date the incident became known; contact for
  information and the encarregado's contact when applicable.
- The controller keeps a **record of every incident**, reported or not, for at
  least **5 years** (art. 10), including at least the date it became known, a
  general description, nature and categories of data, and number of subjects
  affected.
- A processor that suffers an incident informs the controller without undue delay
  and supplies what the controller needs to report.

Confirm with counsel: whether the special regime for small processing agents
(startups, small businesses) changes any deadline for your client.

## Res. CD/ANPD nº 19/2024 (international transfer)

Confirmed on the ANPD page above (2026-11-30):

- Mechanisms regulated: adequacy decisions, standard contractual clauses (SCCs,
  Annex II, to be adopted **in full and without changes**), equivalent foreign
  clauses recognized by the ANPD, specific clauses (prior ANPD approval), global
  corporate rules (ANPD approval).
- Agents had 12 months from publication (23 Aug 2024) to incorporate the SCCs
  into existing contracts (art. 2, sole paragraph).
- Adequacy: the **European Union** was recognized as adequate by Res. nº 32/2026
  (https://www.in.gov.br/web/dou/-/resolucao-n-32-de-26-de-janeiro-de-2026-683334547).
  As of the check date, no other adequacy decision, equivalent clauses, specific
  clauses or global corporate rules had been approved. Re-check the ANPD page
  before relying on this: the list grows.

## GDPR differences

State only these as fact; anything else is a question for counsel.

| Topic | LGPD | GDPR |
|---|---|---|
| Legal bases | 10 in art. 7 (incl. credit protection, health protection, research) | 6 in Art. 6 |
| Breach notice to authority | 3 business days (Res. 15/2024) | 72 hours (Art. 33) |
| Answering an access request | simplified immediately or full within 15 days (art. 19) | within one month, extendable by two more (Art. 12(3)) |
| Impact assessment | ANPD may require a RIPD (art. 38); recommended for high risk | DPIA mandatory for likely high risk (Art. 35) |
| Transfer clauses | ANPD SCCs (Res. 19/2024, Annex II), unchanged | European Commission SCCs |

GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
