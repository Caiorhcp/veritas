# The SPA

## Where state lives

| State | Home | Example |
| ----- | ---- | ------- |
| data from the API | TanStack Query | projects list, current user (`["me"]`) |
| shareable UI state | the URL (`useSearchParams`) | filters, tab, page, sort |
| form state | React Hook Form | sign-in fields, errors |
| local UI state | `useState` / `useReducer` | a dialog open, a hover |
| global client-only state | Zustand in `src/store/` | theme, sidebar collapsed, onboarding step |

Never copy query data into Zustand or `useState`; derive it. A Zustand store that holds
something from the API is a cache bug waiting to happen.

## Data fetching

- One `features/<x>/api.ts` per feature with `useXxx()` query hooks and `useCreateXxx()`
  mutation hooks. Components never call `fetch` or `api()` directly.
- `api(path, schema, init)` sends `credentials: "include"`, parses success bodies with the
  shared schema and turns error bodies into `ApiError { status, body: { code, message } }`.
- Query keys: an array starting with the feature name (`["projects"]`,
  `["projects", id]`). Mutations invalidate the narrowest key that covers what changed;
  use `setQueryData` when the response already is the new value (sign-in sets `["me"]`).
- Defaults: `staleTime: 30_000` globally; `retry: false` on `["me"]` so a 401 is answered
  once. Optimistic updates only where latency is felt (toggles, reordering), with rollback
  in `onError`.
- Sign-out clears the whole query cache, so the next user never sees the previous one's data.

## Routing

`routes/AppRoutes.tsx` holds every route. Public routes first, then a `RequireAuth` layout
route (reads `useMe()`: pending → loading, `null` → `<Navigate to="/sign-in">`), then the
`AppShell` layout, then pages. Signed-in pages are `lazy()` chunks; the sign-in page stays in
the main bundle because it is the first paint for new visitors. The guard is UX only: the API
checks the session on every request.

React Router 8 exports everything from `react-router`; older projects import from
`react-router-dom`. Data routers (`createBrowserRouter` with loaders) are an option when you
want route-level prefetching; with TanStack Query owning data, declarative `<Routes>` is
enough.

## Forms

```tsx
const { register, handleSubmit, formState: { errors } } =
  useForm({ resolver: zodResolver(projectInputSchema) });
```

Use the shared schema, not a copy. Show field errors under the field with
`aria-describedby`; show the server error (`mutation.error.message`) in a `role="alert"`
paragraph. Map `ApiError.body.details` to `setError(path, ...)` when the server validates
something the client cannot (uniqueness).

## Environment and build

- `src/env.ts` parses `import.meta.env` with Zod. Only `VITE_*` variables reach the bundle,
  and everything in the bundle is public.
- `VITE_API_URL` defaults to `/api`; the dev server and `vite preview` proxy `/api` to the API
  so cookies are same-origin in development.
- Budget: check `vite build` output on each feature. Large libraries (charts, editors) load
  with `lazy()` in the route that needs them. Zod is the biggest shared dependency; if the
  initial chunk matters a lot, measure `zod/mini` for the SPA.

## Accessibility and UX baseline

Every page has one `h1`; a skip link reaches `#main`; focus moves to the page heading after
navigation when the content changes completely; loading, empty, error and success states are
all designed; buttons are `<button>`, links are `<a>`. Details in
[design-system.md](design-system.md).
