# Migration

Rule zero: `main` stays deployable after every change. Copy
`templates/migration-tracker.md` to `docs/migration.md` and fill the baseline first.

## Baseline

1. Record versions (React, bundler, router, TypeScript, Node) and build time.
2. Make the current build green; fix or quarantine flaky tests with a ticket.
3. Characterization tests for what you will touch: a Playwright test per critical journey
   (sign-in, the main create/edit flow, checkout) and, for the API, request/response
   snapshots of the endpoints the SPA calls. They pin today's behavior, bugs included.

## Create React App to Vite

CRA is deprecated; moving is mechanical and can land in one or two PRs.

1. `npm rm react-scripts`; add `vite`, `@vitejs/plugin-react`, `vitest`.
2. Move `public/index.html` to the root as `index.html`; replace `%PUBLIC_URL%` with `/`; add
   `<script type="module" src="/src/main.tsx"></script>` (rename `index.tsx` if needed).
3. Env: `REACT_APP_*` → `VITE_*`, `process.env.X` → `import.meta.env.VITE_X`. Add `src/env.ts`
   with Zod so a missing value fails at startup. Grep for leftovers:
   `grep -rn "process.env\|REACT_APP_" src`.
4. `vite.config.ts`: the React plugin, the `@` alias, `server.proxy` replacing CRA's
   `"proxy"` field, `build.outDir: "build"` if the deploy expects it.
5. SVG as components (`import { ReactComponent }`) → `vite-plugin-svgr` or plain `<img>`.
   Files with JSX must end in `.jsx`/`.tsx`.
6. Jest → Vitest: `vitest` globals off, `vi` instead of `jest`, `jsdom` environment for
   component tests. Run both runners for one PR if the suite is large.
7. Scripts: `start` → `vite`, `build` → `vite build`, `test` → `vitest`.
8. Done when the characterization suite passes against `vite preview` and the deployed build.

## Fat components to layers

A "fat component" fetches, transforms, validates and renders. Move one concern per PR, in
this order, each behind a passing test:

1. **Types.** Write the Zod schema for the payload the component receives, in
   `packages/shared` (or `src/schemas/` until the monorepo exists). Parse the response with it.
   The first parse failure in staging is a finding, not a nuisance.
2. **Fetching.** Move `useEffect` + `fetch` + `useState(loading)` into
   `features/<x>/api.ts` as a `useQuery` hook. Delete the manual loading/error state.
3. **Mutations.** Each submit handler becomes a `useMutation` with invalidation.
4. **Forms.** Hand-rolled validation → React Hook Form + `zodResolver(schema)`.
5. **Rendering.** Split what is left into organism (feature) + atoms/molecules (shared).
6. **Global state.** Context or Redux slices that mirror server data are deleted once the
   query hook owns it; what stays is client-only state for Zustand.

## Untyped API to shared schemas

1. Inventory endpoints the SPA calls (grep `fetch(`, `axios.`) into the tracker.
2. For each endpoint, write request and response schemas in `shared`, and parse on the SPA
   side first (it catches the API's real behavior without touching the API).
3. Validate on the API side with the same schemas (`validate("json", schema)` in Hono, a Zod
   pipe in Nest, or a middleware in Express).
4. Standardize the error body to `{ error: { code, message, requestId, details? } }`; the SPA
   client accepts both shapes during the transition.
5. Generate `/openapi.json` from the schemas; add the drift test.
6. Done per endpoint when both sides import the schema and no `any` remains on the path.

## Logic out of API handlers

Same pattern on the server: characterization test on the endpoint → extract `service.ts` with
the rules (receives ids, returns shared types) → extract `repository.ts` with the queries
(add the owner filter here; this is where ownership bugs are found) → handler shrinks to
validate, call, respond.

## Schema changes

Expand → migrate → contract, each a separate deploy:
1. **Expand:** add the new column/table, nullable or with a default. Code writes both.
2. **Migrate:** backfill in batches (a script or job), then switch reads to the new column.
3. **Contract:** once no deployed version reads the old column, drop it.

Renames are add + backfill + drop, never `ALTER ... RENAME` while old code runs. Adding
`NOT NULL` on a big table: add a `CHECK ... NOT VALID`, validate it, then set `NOT NULL`.
