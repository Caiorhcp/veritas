# Data subject rights (art. 18) and consent records

Part of `veritas-en:lgpd-audit`, Phase 5. Goal: each right can be served by the product
(self-service or an admin action) and leaves a trace, without a developer
running SQL by hand.

## Rights checklist (mark each in the report)

| Right (art. 18) | Product mechanism | Status |
|---|---|---|
| I. Confirmation that data is processed | account page or support answer from the data map | exists / partial / missing |
| II. Access | "Download my data" (JSON) + readable summary | |
| III. Correction | edit profile; admin action for fields users can't edit | |
| IV. Anonymization, blocking or deletion of unnecessary or unlawful data | admin action per record/field | |
| V. Portability | same export as access, machine-readable (JSON/CSV), documented fields | |
| VI. Deletion of consent-based data | account deletion flow + consent revocation purge | |
| VII. Who the data was shared with | list generated from the data map's third-party column | |
| VIII. Information about refusing consent | text next to each consent toggle | |
| IX. Revoking consent | toggle in settings, as easy as giving it (art. 8, § 5) | |
| Art. 20. Review of automated decisions | human review path for scores/flags that affect the user | |

Deadlines (art. 19): access in simplified form immediately, or a full declaration
(origin, criteria, purpose) within **15 days** of the request. Requests are free
of charge (art. 18, § 5). If the controller can't act immediately, it answers with
the reason or with who the right agent is (art. 18, § 4).

## Design rules

- **Identity first.** Self-service works only for the logged-in owner. Requests by
  e-mail or support go through re-authentication or an identity check before any
  data leaves; a wrong-person export is itself an incident.
- **One request log** (no personal data beyond the internal id):

```sql
create table privacy_requests (
  id uuid primary key,
  subject_id uuid not null,                 -- internal id
  kind text not null check (kind in ('confirm','access','correct','delete','portability','sharing_info','revoke_consent','review_decision')),
  status text not null default 'open' check (status in ('open','done','refused','partial')),
  received_at timestamptz not null default now(),
  due_at timestamptz not null,              -- received_at + 15 days for full access declarations
  closed_at timestamptz,
  handled_by text,                          -- staff id, not name
  note text                                 -- reason for refusal/partial (art. 18, § 4), no personal data
);
```

- **Exports are built from the data map**, not from "everything in the user row":
  each mapped table contributes a section; files are listed with signed URLs that
  expire. Keep the export builder next to the map so new tables are not forgotten
  (add a test that fails when a table with a `user_id` column is missing from the
  exporter).
- **Deletion is a workflow**, not a `DELETE` statement: (1) confirm identity and
  intent, (2) cancel active subscriptions and recurring charges, (3) delete or
  anonymize per the retention table, keeping what law requires (art. 16, I),
  (4) delete files, (5) call third parties that hold copies (art. 18, § 6),
  (6) write `deletion_log`, (7) tell the user what was kept and why.

## Next.js (App Router): access/portability export

```ts
// src/app/api/me/export/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/server/auth";            // your session helper
import { buildSubjectExport } from "@/server/privacy/export";
import { logPrivacyRequest } from "@/server/privacy/requests";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const data = await buildSubjectExport(session.user.id); // one section per mapped table
  await logPrivacyRequest(session.user.id, "access", "done");
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="my-data.json"',
      "cache-control": "no-store",
    },
  });
}
```

## Django REST: deletion request

```python
class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ConfirmDeletionSerializer(data=request.data, context={"user": request.user})
        serializer.is_valid(raise_exception=True)          # re-auth: password or OTP
        privacy.request_deletion(request.user)              # service: cancel billing, mark closed_at, enqueue
        return Response({"status": "scheduled"}, status=202)
```

The service sets `closed_at`, blocks login, and the retention job does the hard
delete after the grace period (see `retention-and-deletion.md`).

## NestJS: correction by admin with trail

```ts
@Patch("admin/subjects/:id")
@Roles("privacy_officer")
async correct(@Param("id") id: string, @Body() dto: CorrectSubjectDto, @Req() req) {
  await this.subjects.correct(id, dto);                       // DTO allowlists editable fields
  await this.requests.log({ subjectId: id, kind: "correct", status: "done", handledBy: req.user.id });
  await this.vendors.propagateCorrection(id, Object.keys(dto)); // art. 18, § 6
}
```

## Hono: sharing information (art. 18, VII)

Serve the list from a versioned file generated from the data map, so legal text
and code don't drift:

```ts
app.get("/me/sharing", requireAuth, (c) => c.json(sharingList)); // [{ vendor, purpose, country }]
```

## React Native and Vite

The client needs: a settings screen with "download my data", "delete my account"
(with re-auth and an explanation of what is kept), consent toggles, and a link to
the privacy notice. The logic lives on the server; the client calls it.

## Consent records

Needed when the legal basis is consent (art. 7, I; art. 11, I for sensitive data;
art. 14 for children). The controller must be able to prove consent (art. 8,
§ 2 puts that burden on the controller).

```sql
create table consents (
  id uuid primary key,
  subject_id uuid not null,
  purpose text not null,              -- 'marketing_email', 'product_analytics', ...
  text_version text not null,         -- version of the wording shown
  granted boolean not null,
  source text not null,               -- 'signup_form', 'settings', 'cookie_banner'
  created_at timestamptz not null default now()
);
create index on consents (subject_id, purpose, created_at desc);
```

- Append-only: revocation is a new row with `granted = false`; the current state
  is the latest row per purpose.
- Every component that depends on consent reads the current state at use time
  (analytics init, marketing list sync), and revocation triggers the purge or
  unsubscribe on the vendor side.
- The wording shown is versioned and stored (or kept in git with the version tag).
- Pre-ticked boxes or consent bundled into terms of use are findings: consent must
  be specific to a purpose, and generic authorizations are void (art. 8, § 4).

## Tests to write

- Export contains every mapped table (fails when a new `user_id` table is added
  without updating the exporter).
- Export endpoint returns 401 without session and never returns another user's data.
- Deletion workflow cancels billing, deletes files, writes the log, keeps legally
  required records.
- Revoking consent stops the related SDK/sync on next use.
