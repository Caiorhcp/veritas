# API, auth and data

## A module, end to end

```
modules/<x>/routes.ts      new Hono<AuthEnv>().use(requireUser).get(...).post(validate("json", s), ...)
modules/<x>/service.ts     export async function create(ownerId, input): Promise<SharedType>
modules/<x>/repository.ts  export async function insert(ownerId, input) { db.insert(...).returning() }
app.ts                     .route("/<x>", xRoutes)
lib/openapi.ts             add the paths; test/openapi.test.ts enforces it
test/<x>.test.ts           through app.request(); one test per rule, one for ownership
```

Keep chaining (`new Hono().get().post()`) in route files: it keeps the route types intact if
you later adopt Hono's RPC client ([decisions](decisions.md#rest-or-rpc)).

## Validation

`lib/validate.ts` wraps `@hono/zod-validator` so a failure throws
`AppError("VALIDATION", 422, ..., [{ path, message }])`. Validate `json`, `param` and `query`
targets; read them only through `c.req.valid(target)`. Ids in params are `z.uuid()`, so a
malformed id is a 422, never a Postgres cast error.

## Auth: cookie sessions (the default)

- Sign-up/sign-in creates 32 random bytes (base64url) → cookie; the database stores only
  `sha256(token)` with `user_id` and `expires_at`. A leaked table yields no usable sessions.
- Cookie: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` and the `__Host-` prefix in
  production (no `Domain`, so a sibling subdomain cannot overwrite it).
- Passwords: `Bun.password.hash` (Argon2id by default). Unknown emails are verified against a
  dummy hash so response time does not reveal which emails exist.
- Sign-out deletes the row: revocation is immediate. "Sign out everywhere" is
  `delete from sessions where user_id = $1`.
- `requireUser` reads the cookie, looks up the hash with `expires_at > now()`, sets
  `c.var.user`. Expired rows: a daily `delete from sessions where expires_at < now()`.
- Extend as needed: sliding expiry (refresh `expires_at` when less than half remains),
  email verification and reset tokens (same hashed-token pattern, short TTL, single use),
  OAuth (a library such as Arctic, or a hosted provider) creating the same session.

### JWT and refresh instead

Choose it when non-browser clients (mobile, CLI, partners) call the API or when the API must
verify identity without a database lookup. Shape: access JWT of 5–15 minutes kept in memory
(not `localStorage`) and sent as `Authorization: Bearer`; refresh token in an httpOnly cookie
scoped to `/auth/refresh`, rotated on every use, with reuse detection (a family id; a reused
refresh token revokes the family). Revocation needs a deny list or short TTLs, which is the
cost you pay. For a browser-only SPA, cookie sessions are simpler and safer.

## CSRF and CORS

The defenses, all in the starter:

1. `SameSite=Lax`: the browser does not send the cookie on cross-site POST, PUT, PATCH,
   DELETE or fetch.
2. JSON-only bodies: a cross-origin `application/json` request needs a CORS preflight, which
   `cors({ origin: WEB_ORIGIN, credentials: true })` refuses for any other origin.
3. `csrf({ origin: WEB_ORIGIN })`: Hono rejects form-type requests (urlencoded, multipart,
   text/plain) unless `Origin` or `Sec-Fetch-Site` passes; those are the requests a plain
   HTML form can send cross-site.

"Same site" means same registrable domain: `app.example.com` and `api.example.com` are
same-site, so Lax works. If SPA and API are on unrelated domains, serve the API under the
SPA's origin (`/api/*` routed by the CDN), which also removes CORS entirely; do not switch to
`SameSite=None` unless you add a CSRF token.

## Rate limiting

`rateLimit({ limit, windowMs })` is a fixed window per client IP. Apply it to sign-in,
sign-up, password reset and any expensive or enumerable endpoint. The IP comes from the
right-most `X-Forwarded-For` entry, which is correct behind exactly one proxy. With more than
one API instance, move the counters to Redis (or Postgres) so limits are global.

## OpenAPI

`lib/openapi.ts` builds an OpenAPI 3.1 document by hand from the shared schemas through
`z.toJSONSchema(schema, { io })` (`input` for request bodies, `output` for responses). The
route table stays plain Hono; the test compares `app.routes` with the documented paths.
If you prefer route-level definitions, `@hono/zod-openapi` generates the document from
`createRoute()` calls, at the price of a different routing style (not verified here).

## Database and migrations

- Columns snake_case by explicit name, ids `uuid` filled with `uuidv7()` (time-ordered,
  index-friendly), `timestamp with time zone`, foreign keys with `onDelete`.
- Index every foreign key you filter by (`owner_id`, `user_id`).
- `db:generate -- --name <change>` writes SQL; read it before committing. CI regenerates and
  fails on a diff, so schema and migrations cannot drift.
- Production applies migrations with the bundled `dist/db/migrate.js` as a release step.
- Breaking changes go expand → migrate → contract across deploys ([migration.md](migration.md#schema-changes)).
- Multi-step writes use `db.transaction(async (tx) => ...)`, passing `tx` into repository
  functions that need it.

## Tenancy and ownership

Every repository function takes the owner (or tenant) id as its first argument and puts it in
the `where`. When you add organizations, the id becomes `orgId` from the session's active
membership, and the ownership test becomes a cross-tenant test ([decisions](decisions.md#multi-tenancy)).
