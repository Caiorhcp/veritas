# Caching and rendering (Cache Components on)

With `cacheComponents: true` every route is built as a static shell plus dynamic holes.
Your job per component is to answer one question: whose data is this, and how fresh
must it be?

## Decide per component

| Data | Do | Example |
| ---- | -- | ------- |
| the same for everyone, changes rarely | `"use cache"` + `cacheLife("days")` + `cacheTag("x")` | marketing copy, plan prices |
| the same for everyone, changes on writes | `"use cache"` + `cacheTag("x")`, invalidate in the action | public catalog, blog posts |
| per user, must be fresh | no cache; read in a component inside `<Suspense>` | the user's project list |
| per user, costly, a little stale is fine | `"use cache: private"` with a short `cacheLife` | dashboard counters |
| depends on the request but not the user | pass the value in as an argument to a cached function | locale, a search param |

Rules:

1. A function marked `"use cache"` must not call `cookies()`, `headers()` or the session.
   Read them outside and pass plain values in; arguments become part of the cache key.
2. Tag by entity: `cacheTag("projects")` for lists, ``cacheTag(`project:${id}`)`` for one.
3. Put the `<Suspense>` boundary as low as possible, so headings, forms and navigation
   stay in the static shell. The starter's `/projects` page is the pattern.
4. Never cache anything scoped by `userId` with plain `"use cache"`: it would be shared
   across users under the same key if the id were left out of the arguments.

```ts
// features/catalog/repository.ts
import { cacheLife, cacheTag } from "next/cache";

export async function listPublicItems() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.select().from(items).where(eq(items.published, true));
}
```

## After a mutation

| You want | Call | Where |
| -------- | ---- | ----- |
| the user who wrote to see it now | `updateTag("catalog")` | Server Action |
| others to see it soon, no blocking | `revalidateTag("catalog", "max")` | Server Action or Route Handler (webhooks) |
| a route's uncached data to re-render | `revalidatePath("/projects")` | Server Action |

The starter uses `revalidatePath` because the project list is not cached at all; once you
cache something, switch that action to `updateTag`.

## Route Handlers

GET handlers are prerendered when they read nothing from the request. A health check or
anything that must run each time starts with `await connection()` (from `next/server`).

## Reading the build output

`○` static, `◐` partial prerender (static shell + streamed holes), `ƒ` dynamic. A page you
expected as `◐` showing `ƒ` usually reads request data too high in the tree. A build error
naming a "blocking route" means a request read has no `<Suspense>` above it.

Done when: every data read in the app falls in one row of the first table, and the build
table matches what you expected for each route.
