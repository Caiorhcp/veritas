# Architecture: layers, boundaries, errors, logging

## Contents

- [Layers and what each may import](#layers)
- [Server Actions vs Route Handlers](#server-actions-vs-route-handlers)
- [Server and Client Components](#server-and-client-components)
- [Errors](#errors)
- [Logging](#logging)
- [Where a new file goes](#where-a-new-file-goes)

## Layers

| Layer | Lives in | May import | Must not |
| ----- | -------- | ---------- | -------- |
| Route | `src/app/**` | features (actions, components, service for reads), components, lib | contain SQL or business rules |
| Action | `features/<x>/actions.ts` | `lib/session`, service, `next/cache`, `next/navigation` | contain SQL; skip `requireUser()` |
| Service | `features/<x>/service.ts` | schema, repository, `lib/errors` | import `next/*`, read cookies/headers, know about forms |
| Repository | `features/<x>/repository.ts` | `lib/db`, `db/schema`, `drizzle-orm` | validate, authorize, throw HTTP-ish errors |
| Schema | `features/<x>/schema.ts` | `zod` | import anything else from the app |
| Shared UI | `components/<level>/` | lower levels only | import features or fetch data (atoms, molecules) |

Why this split pays off:

- **Service takes `userId` as an argument.** The same function runs from a Server Action,
  a Route Handler, a cron job or a test. It is the unit you test.
- **Repository scopes every query by owner or tenant.** "Find by id" does not exist;
  "find owned" does. A forgotten check then returns nothing instead of someone else's row.
- **Schema is the boundary contract.** Parse at the service entry (`projectInput.parse`),
  so actions, routes and jobs all get the same validation.

Grow the structure only when the code asks for it. A feature with one read and no rules
can start with `queries.ts` and no service; add the service when the first rule shows up.

## Server Actions vs Route Handlers

| Use a **Server Action** when | Use a **Route Handler** (`app/**/route.ts`) when |
| ---------------------------- | ------------------------------------------------ |
| your own UI mutates data (forms, buttons) | something other than your UI calls it: webhooks, mobile apps, partners, cron services |
| progressive enhancement matters (works before JS loads) | you need a specific HTTP contract: status codes, headers, streaming, file download |
| the caller is a React component | you need GET with caching semantics, or a public API |

Rules for both:

1. **Each one is a public endpoint.** A Server Action can be called with a crafted POST
   even if no button shows it. Authenticate and authorize inside it, every time.
2. **Validate the input with Zod**, through the service.
3. **Return data, not exceptions, for expected failures.** Actions return
   `ActionResult` (`{ ok: true, data } | { ok: false, error, fieldErrors? }`); Route
   Handlers return a status code and a JSON body.
4. **Revalidate after a successful mutation**, never before.
5. **`redirect()` throws on purpose.** Call it after the `try/catch`, not inside it,
   or your catch swallows the redirect.
6. **Webhooks** read the raw body (`await request.text()`), verify the signature first,
   and are idempotent by event id.
7. Data reads for pages do not go through actions or your own API: Server Components
   call the service directly.

## Server and Client Components

- Server by default. Add `"use client"` only to the component that needs state, effects,
  browser APIs or event handlers, and keep it a leaf: pass server-fetched data in as props.
- A client component cannot import server-only modules (`lib/db`, `lib/auth`). The
  `server-only` import in `lib/session.ts` turns that mistake into a build error.
- Forms: `<form action={serverAction}>` plus `useActionState` for errors and
  `useFormStatus` for the pending state. That works without JavaScript and needs no
  client fetch library. Reach for React Hook Form only for complex client-side forms
  (multi-step, dynamic arrays); share the same Zod schema.
- Client-side data libraries (TanStack Query, SWR) are for live client state: polling,
  infinite scroll, optimistic lists. Not for the first render.

## Errors

Two kinds, handled differently:

| Kind | Examples | Where it goes |
| ---- | -------- | ------------- |
| Expected | invalid input, not found, not allowed, limit reached | `ZodError` or `AppError(code, message)` → `toActionError` → `ActionResult` shown in the form |
| Unexpected | bug, database down, third party timeout | thrown → logged → nearest `error.tsx` shows a generic message and the digest |

- `app/error.tsx` (client component) catches render errors per route segment. Add
  `app/global-error.tsx` only if the root layout itself can fail.
- `notFound()` from `next/navigation` renders the nearest `not-found.tsx`.
- Never send `err.message` of an unexpected error to the client; it can carry SQL or
  secrets. `toActionError` logs it and returns fixed text.
- Do not wrap everything in try/catch. Catch where you can do something useful (turn an
  expected error into a message); let the rest reach the boundary.

## Logging

- `pino` to stdout as JSON. Vercel, Docker and log drains read it without config.
- Log at boundaries: an unexpected error (with `err`), a security event (failed
  sign-in burst, forbidden access), a slow external call. Not every request.
- `redact` passwords, tokens, cookies and authorization headers in the logger config.
  Personal data (names, emails, document numbers) is logged by id, not by value.
- For tracing and metrics, Next.js supports OpenTelemetry through
  `instrumentation.ts`; add it when you have a backend to send spans to.

## Where a new file goes

| You are adding… | Put it in |
| --------------- | --------- |
| a page, layout, loading or error UI | `src/app/<route>/` |
| a webhook or public API endpoint | `src/app/api/<name>/route.ts`, calling a service |
| a business rule | `features/<x>/service.ts` |
| a query | `features/<x>/repository.ts` |
| a form for one feature | `features/<x>/components/` |
| a button, input, badge used anywhere | `components/atoms/` |
| label + input + error, a search box | `components/molecules/` |
| a header, a data table used by two features | `components/organisms/` |
| a page skeleton reused by several routes | `components/templates/` |
| a helper used by two features | `src/lib/` |
| a background job | `features/<x>/jobs.ts`, triggered by a Route Handler ([decisions](decisions.md#background-jobs-and-cron)) |
