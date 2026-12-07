# Retention and deletion

Part of `veritas-en:lgpd-audit`, Phase 4. Art. 15 says when processing ends; art. 16 says
data is then eliminated, except where it may be kept (legal obligation, research,
transfer within the law, controller's exclusive use once anonymized). The
controller sets the periods; the code makes them true.

## Decide the action per table

| Action | When | What the code does |
|---|---|---|
| **Delete** | no reason to keep after the purpose ends | hard delete rows and files |
| **Anonymize** | aggregate value remains (metrics, history) | overwrite identifying columns; drop links to the person |
| **Keep, then delete** | legal obligation (fiscal, labor, health records, consumer law) | keep until the legal period ends; restrict access meanwhile; then delete |
| **Block** | dispute or pending request | flag that hides the record from normal use |

Pseudonymizing (replacing a CPF with a hash that is still linkable) is not
anonymization: if you can re-identify with reasonable means, it is still personal
data (art. 5, III and art. 12).

## Retention table (goes into the report)

| Data | Table/bucket | Today | Rule (controller decides) | Mechanism | Status |
|---|---|---|---|---|---|
| Signup leads never confirmed | `pending_signups` | forever | 7 days (suggested) | nightly job | missing |
| Closed account profile | `users` | soft delete | delete 30 days after closure (suggested) | job + deletion_log | missing |
| Invoices | `invoices` | forever | legal period (ask counsel) | keep, restricted role | partial |
| App logs | log drain | provider default | 30 days (suggested) | provider setting | unknown |

## Sector rules that override "delete on request"

Some records have a legal minimum. Examples to raise with counsel (not a complete
list):

- **Patient records (prontuário)**: Lei 13.787/2018, art. 6, allows elimination
  only after at least **20 years from the last entry**
  (https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm).
  A clinic's "delete my account" removes login, marketing and app data, and keeps
  the clinical record locked to clinical roles until that period ends.
- **Fiscal and accounting records, labor records, consumer disputes**: periods
  come from tax, labor and consumer law; ask counsel for the controller's case.

In code: the deletion workflow splits each table into "delete now", "anonymize"
and "keep until <date>, restricted role", and tells the subject what was kept and
why (art. 16, I; art. 18, § 4).

## Patterns that apply to every stack

- **Soft delete is not deletion.** `deleted_at` / `is_active=False` hides data from
  the UI but keeps it. Pair it with a hard-delete job after a grace period.
- **Cascade the files.** Deleting a row leaves its uploads in S3/Blob/Storage.
  Delete objects in the same job, or keep an orphan sweep.
- **Third parties too** (art. 18, § 6): when deletion or correction happens, call
  the vendor APIs that hold copies (e-mail marketing list, CRM, analytics person,
  payment customer when the contract allows). List the calls in the job.
- **Batch and resume.** Delete in batches with a limit, so a long job doesn't lock
  tables and can resume after a failure.
- **Log the run, not the people**: job name, rows affected, duration.
- **Logs, caches, search indexes, data warehouses**: they hold copies; each needs
  a retention setting or a purge path.

## Django

```python
# accounts/management/commands/purge_closed_accounts.py
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from accounts.models import User, DeletionLog

GRACE = timedelta(days=30)  # decided by the controller

class Command(BaseCommand):
    help = "Hard-deletes accounts closed more than GRACE ago."

    def handle(self, *args, **opts):
        cutoff = timezone.now() - GRACE
        total = 0
        while True:
            ids = list(User.objects.filter(closed_at__lt=cutoff).values_list("id", flat=True)[:500])
            if not ids:
                break
            with transaction.atomic():
                for user in User.objects.filter(id__in=ids):
                    user.avatar.delete(save=False)       # files first
                DeletionLog.objects.bulk_create([DeletionLog(subject_id=i) for i in ids], ignore_conflicts=True)
                User.objects.filter(id__in=ids).delete()  # FK on_delete decides children
            total += len(ids)
        self.stdout.write(f"purged={total}")
```

Schedule with cron, Celery beat or your platform's scheduler. Review each FK's
`on_delete`: `PROTECT` blocks the purge (sometimes on purpose, for fiscal data);
`SET_NULL` keeps the child row (anonymize its personal columns too).

## NestJS (Prisma or TypeORM)

```ts
// retention.service.ts
import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { PrismaService } from "../prisma.service";

@Injectable()
export class RetentionService {
  private readonly log = new Logger(RetentionService.name);
  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async purgePendingSignups() {
    const cutoff = new Date(Date.now() - 7 * 864e5); // controller's rule
    const { count } = await this.prisma.pendingSignup.deleteMany({ where: { createdAt: { lt: cutoff } } });
    this.log.log(`purgePendingSignups deleted=${count}`);
  }
}
```

Requires `ScheduleModule.forRoot()`. With several instances running, guard the job
with a database advisory lock or run it from a single worker, so it doesn't run in
parallel. TypeORM equivalent: `repo.delete({ createdAt: LessThan(cutoff) })`.

## Next.js (serverless)

No long-running process: expose a protected Route Handler and call it from the
platform scheduler (for example Vercel Cron Jobs in `vercel.json`).

```ts
// src/app/api/jobs/retention/route.ts
import { NextResponse } from "next/server";
import { purgeExpired } from "@/server/retention";

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await purgeExpired({ batch: 500 });
  return NextResponse.json(result);
}
```

Keep each run within the function time limit: small batches, and let the next run
continue.

## Bun + Hono + Drizzle

```ts
// src/jobs/retention.ts
import { and, inArray, isNotNull, lt } from "drizzle-orm";
import { db } from "../db";
import { users, deletionLog } from "../db/schema";

export async function purgeClosedAccounts(now = new Date()) {
  const cutoff = new Date(now.getTime() - 30 * 864e5);
  const rows = await db.select({ id: users.id }).from(users)
    .where(and(isNotNull(users.closedAt), lt(users.closedAt, cutoff))).limit(500);
  if (rows.length === 0) return 0;
  const ids = rows.map((r) => r.id);
  await db.transaction(async (tx) => {
    await tx.insert(deletionLog).values(ids.map((id) => ({ subjectId: id }))).onConflictDoNothing();
    await tx.delete(users).where(inArray(users.id, ids));
  });
  return ids.length;
}
```

Run it from the scheduler your host provides (system cron calling a protected
route, a worker, or the platform's scheduled trigger), and test it with `bun test`
using a fixed `now`.

## React Native and Vite (client side)

- Logout clears local storage, secure storage, caches and push token registration.
- Account deletion in the app calls the server flow; it never just clears local
  data and calls it done.
- App stores require in-app account deletion when the app allows account
  creation; check the current store guidelines for your app.

## Tests to write

- Job deletes rows older than the cutoff and keeps younger ones (fixed clock).
- Job deletes the attached files (mock storage, assert the call).
- Deletion log gets the ids; re-running the job is a no-op.
