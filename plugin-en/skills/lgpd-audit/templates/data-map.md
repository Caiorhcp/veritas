# Personal data map — <product> — <YYYY-MM-DD>

> Prepared by an AI agent from source code and configuration. Not legal advice.
> Legal bases and retention periods marked *(suggested)* need review by the
> controller's counsel or DPO (encarregado).

Controller: <company> · Processor(s): <if any> · Scope: <repos/paths>

## Map

| # | Data | Class | Where (file:line / table.column) | Purpose | Legal basis *(suggested)* | Retention today → proposed | Who accesses | Third party (country) | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | E-mail | personal | `prisma/schema.prisma:18` `User.email` | login, receipts | art. 7, V — contract *(suggested)* | forever → account life + 30 days *(suggested)* | app, support role | e-mail provider (unverified) | also sent to analytics as distinct id (F-02) |
| 2 | CPF | personal | `Customer.cpf` | invoicing | art. 7, II — legal obligation *(suggested)* | forever → fiscal period *(ask counsel)* | finance role | payment provider (US) | logged on checkout error (F-01) |
| 3 | Health notes | **sensitive** | `Appointment.notes` (free text) | care | art. 11, II, f *(suggested)* | forever → *(ask counsel)* | clinicians | none found | encrypt at rest; access trail |

Classes: personal · sensitive (art. 5, II) · child/adolescent (art. 14) ·
high-risk (financial, credentials, secrecy, large volume).

## Questions for the controller

1. <purpose of field X is unknown — keep, drop, or document?>
2. <retention for table Y?>
