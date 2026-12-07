# Redaction patterns: logs, errors, URLs, exports, backups, analytics

Part of `veritas-en:lgpd-audit`, Phase 3. Two layers, always both:

1. **At the call site**: log the internal identifier and the event, not the person
   (`order.paid user_id=812 order_id=5531`). This is the real fix.
2. **In the logger**: a redaction net that catches what slips through (a new field,
   a library that logs the request). It is a safety net, never the only fix.

Every redaction gets a test that feeds a known fictional value and asserts it is
absent from the output.

## Node: pino (Next.js, NestJS, Hono, plain Node)

```ts
// src/lib/logger.ts
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: [
      "req.headers.authorization", "req.headers.cookie", 'res.headers["set-cookie"]',
      "*.password", "*.token", "*.cpf", "*.email", "*.phone", "*.birthDate", "*.address",
      "body", "req.body", // request bodies never belong in logs
    ],
    censor: "[redacted]",
  },
});
```

`*.field` matches one level deep. For deeper objects, list the path or log a
picked subset: `logger.info({ userId: user.id, plan: user.plan }, "plan.changed")`.

**NestJS** with `nestjs-pino`:

```ts
LoggerModule.forRoot({
  pinoHttp: {
    redact: ["req.headers.authorization", "req.headers.cookie", "req.body"],
    customProps: (req) => ({ userId: (req as any).user?.id }), // id, not the user
  },
});
```

Nest's built-in `Logger` has no redaction: either switch to `nestjs-pino` or wrap
calls so only ids reach it. Interceptors that log `request.body` or the response
are a frequent leak: log route, status and duration instead.

**Hono**: `hono/logger` prints method and path. If paths can carry personal data
(`/users/by-email/...`), fix the route (move the value to a POST body) rather than
the logger.

**Next.js**: `console.*` in Server Components, Route Handlers and Server Actions
goes to the platform's log drain (and to any log integration attached to it).
Route everything through the shared `logger`; search for `console.log(` in
`src/app/**` as part of the audit.

### Masking helper (for messages that must mention a contact)

```ts
export const maskEmail = (e: string) => e.replace(/^(.).*(@.*)$/, "$1***$2");
export const maskCpf = (c: string) => c.replace(/\D/g, "").replace(/^\d{9}/, "***.***.***-");
```

Use masks for support messages only; logs carry ids.

### Test (Vitest/Jest)

```ts
import { Writable } from "node:stream";
import pino from "pino";

it("never writes CPF or e-mail", () => {
  let out = "";
  const sink = new Writable({ write(c, _e, cb) { out += c; cb(); } });
  const log = pino({ redact: { paths: ["*.cpf", "*.email"], censor: "[redacted]" } }, sink);
  log.info({ customer: { cpf: "000.000.000-00", email: "fake@example.test" } }, "x");
  expect(out).not.toContain("000.000.000-00");
  expect(out).not.toContain("fake@example.test");
});
```

Better still: import the real `logger` config into the test, so the test fails
when someone removes a path.

## Python: Django

```python
# core/logging.py
import logging, re

PATTERNS = [
    re.compile(r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b"),          # CPF
    re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+"),                 # e-mail
    re.compile(r"\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b"),           # BR phone
]

class RedactPersonalData(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        message = record.getMessage()
        for p in PATTERNS:
            message = p.sub("[redacted]", message)
        record.msg, record.args = message, ()
        return True
```

```python
# settings.py
LOGGING = {
    "version": 1,
    "filters": {"redact": {"()": "core.logging.RedactPersonalData"}},
    "handlers": {"console": {"class": "logging.StreamHandler", "filters": ["redact"]}},
    "root": {"handlers": ["console"], "level": "INFO"},
}
```

Also check: `DEBUG = False` in production (debug pages dump request data and
settings), `django.db.backends` logger not at `DEBUG` in production, and DRF
exception handlers that echo `request.data`.

Test:

```python
def test_redacts_cpf(caplog):
    logger = logging.getLogger("t"); logger.addFilter(RedactPersonalData())
    with caplog.at_level(logging.INFO):
        logger.info("cliente %s", "000.000.000-00")
    assert "000.000.000-00" not in caplog.text
```

## Error trackers (Sentry and similar)

- Keep `send_default_pii=False` (Python) / `sendDefaultPii: false` (JS); set it
  explicitly so a future edit is visible in review.
- Scrub in `before_send` / `beforeSend`: drop `request.data`, cookies, auth headers,
  and set `user` to `{ id }` only.

```ts
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  sendDefaultPii: false,
  beforeSend(event) {
    if (event.request) { delete event.request.data; delete event.request.cookies; }
    if (event.user) event.user = { id: event.user.id };
    return event;
  },
});
```

```python
def before_send(event, hint):
    req = event.get("request", {})
    req.pop("data", None); req.pop("cookies", None)
    if "user" in event: event["user"] = {"id": event["user"].get("id")}
    return event

sentry_sdk.init(dsn=..., send_default_pii=False, before_send=before_send)
```

- Session replay in error tools: keep text and input masking on.
- Record the vendor and its region in the third-party table.

## React Native

- Strip `console.*` from release builds (for example
  `babel-plugin-transform-remove-console` in the production env of
  `babel.config.js`); device logs are readable on rooted devices and by crash
  reporters.
- Tokens and personal data in SecureStore/Keychain, not AsyncStorage/MMKV.
- Push tokens and device ids are personal data: map them, and delete them on logout
  and account deletion.

## URLs

Personal data in a path or query string is copied into access logs, CDN logs,
browser history, `Referer` headers and analytics page views. Fix at the route:
search by CPF or e-mail becomes `POST` with the value in the body; public links
use opaque ids (UUID), never e-mail or CPF.

## Exports (CSV, XLSX, PDF)

Checklist per export endpoint:

- [ ] Authenticated and authorized by role; objects filtered by tenant/owner.
- [ ] Column allowlist written in code (no "all columns of the model").
- [ ] Audit row: who, when, which filter, row count (no row contents).
- [ ] Streamed to the requester; if a file is stored, short-lived signed URL and a
      purge job.
- [ ] Formula injection guard on every cell:

```ts
const safeCell = (v: unknown) => {
  const s = String(v ?? "");
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
};
```

```python
def safe_cell(v):
    s = "" if v is None else str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s
```

## Backups and dumps

- Encrypted at rest; access limited to named roles; retention window written down
  (for example 30 days) and enforced by the provider's lifecycle rule.
- **Deletions must survive a restore.** Keep a deletion log (internal id + date,
  no personal data) and re-apply it after any restore:

```sql
create table deletion_log (subject_id uuid primary key, deleted_at timestamptz not null default now());
-- after a restore:
delete from customers where id in (select subject_id from deletion_log);
```

- Dumps for local debugging or staging are a leak path in themselves; the audit
  records where any exist and who has them, as a finding.

## Analytics, pixels, replay, chat widgets

- `identify` with the internal id, never e-mail, CPF or phone as the distinct id.
- Event properties: allowlist; no free text typed by the user (search terms and
  form contents often carry names and documents).
- Load non-essential trackers **after** consent when consent is the basis
  (most SDKs have an opt-out-by-default or deferred init option; use it and init on
  consent).
- Session replay: input and text masking on; pages with sensitive data excluded.
- Sensitive data (health, children) never becomes an analytics property or an ads
  audience.
