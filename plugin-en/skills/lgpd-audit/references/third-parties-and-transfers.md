# Third parties and international transfer (art. 33)

Part of `veritas-en:lgpd-audit`, Phase 6. Every external service that receives personal
data is a processor (or another controller) of the controller's data. If it stores
or processes the data outside Brazil, that is an international transfer, allowed
only in the cases of art. 33 and regulated by Res. CD/ANPD nº 19/2024.

## Method

1. Start from the third-party list of Phase 1 (manifests, tag snippets, env
   examples such as `SENTRY_DSN`, `POSTHOG_KEY`, `RESEND_API_KEY`, SMTP host).
2. For each, read the call sites and write **what the code sends**, field by
   field. "Analytics" is not an answer; `identify(user.id, { plan, signup_date })`
   is.
3. Find **where it processes**: the vendor's region setting in code or config
   (EU/US host, `region:` option, data residency setting), and the vendor's own
   subprocessor or data-location page. Name the document you used; if you could
   not check, write `unverified`.
4. Mark the **mechanism to confirm** with counsel (art. 33 + Res. 19/2024):
   - destination with an ANPD adequacy decision (as of 2026-11-30: the European
     Union, Res. nº 32/2026; re-check the ANPD list);
   - ANPD standard contractual clauses (Annex II of Res. 19/2024) in the contract
     or DPA, adopted without changes;
   - specific and highlighted consent for the transfer (art. 33, VIII), rarely the
     right fit for core product vendors;
   - necessity for contract performance or other cases of art. 33, IX, as
     counsel decides.
5. **Minimize** before you document: the cheapest compliant transfer is the one
   that doesn't happen. Drop fields the vendor doesn't need, switch to an
   in-region host where the vendor offers one, hash or pseudonymize ids sent to
   analytics.

You never mark a mechanism as "in place" from what vendors usually do. "In place"
requires a document (contract, DPA, signed SCC addendum) the controller confirms.

## Table (goes into the report)

| Vendor | Purpose | Data sent (from code) | Where in code | Processing location (source) | Transfer? | Mechanism to confirm | Contract/DPA | Action |
|---|---|---|---|---|---|---|---|---|
| Error tracker | crash reports | user id, stack traces, request URL | `src/instrumentation.ts:4` | US (vendor DPA page, checked 2026-11-30) | yes | SCCs (Res. 19/2024) in DPA | unknown | ask controller; scrub request bodies |
| Transactional e-mail | password reset, receipts | e-mail, name | `src/lib/mail.ts:12` | unverified | likely | ask counsel | unknown | confirm region |
| Product analytics | usage | internal id, plan; **e-mail as distinct id** | `src/lib/analytics.ts:9` | EU host in config | yes (EU) | adequacy (EU, Res. 32/2026) | unknown | stop sending e-mail |

## Special cases

- **LLM providers**: prompts often contain user content with personal and even
  sensitive data. Record: which fields go into prompts, whether the provider
  retains or trains on inputs under the plan in use (from the provider's terms),
  region, and whether there's a zero-retention or regional option. Strip or
  pseudonymize identifiers before sending where the feature allows.
- **Hosting and databases**: the cloud region of the database, object storage and
  backups is a transfer too when outside Brazil. Read it from infra config
  (`fly.toml`, `vercel.json`, Terraform, `render.yaml`, Supabase project region).
- **Front-end tags** send data straight from the user's browser: IP address,
  device data, page URLs (with any personal data in them), cookies. They count.
- **Mobile SDKs** may collect device identifiers automatically; read the SDK
  configuration and the platform privacy manifests/labels the app declares.
- **Sensitive data** shared with a third party for economic advantage is
  restricted for health data (art. 11, § 4); flag any such flow as Critical for
  counsel review.

## Findings typical of this phase

- Vendor receives more fields than its purpose needs (necessity, art. 6, III).
- No record of the vendor anywhere in the privacy notice or processing records
  (art. 9 and art. 37).
- Region configurable but left on a default outside Brazil without a decision.
- Tags load before consent when consent is the basis.
