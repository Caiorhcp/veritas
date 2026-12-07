# Architecture

## Layers and what each may import

| Layer | Folder | Holds | May import |
| ----- | ------ | ----- | ---------- |
| Routes | `src/app/` | `_layout.tsx` files (providers, guards, headers), one screen per file | features, components, services (types only), stores (read) |
| Features | `src/features/<x>/` | `api.ts` (query keys + hooks), `schema.ts`, organisms such as `SignInForm`, `ProjectList` | components, services, stores, theme |
| Components | `src/components/atoms|molecules|templates/` | domain-free UI | theme, other components of a lower level |
| Services | `src/services/` | API client, storage, query client, notifications, error reporting | stores, `env` |
| Stores | `src/stores/` | Zustand: session status, preferences, UI flags that outlive a screen | nothing in `src/` |
| Theme | `src/theme/` | tokens, `useTheme` | nothing in `src/` |

Rules that keep it that way:

- Routes compose. A screen file that grows a `useEffect` with `fetch`, a business rule or a
  `StyleSheet` longer than layout spacing is doing a feature's job: move it.
- Features never import each other. Shared needs go down a level (a component, a service) or
  become a new feature.
- Only `services/api.ts` knows the base URL; only `token-storage.ts` touches SecureStore.
- Every server response is parsed with a Zod schema at the boundary (`api.request(path, schema)`).
  A schema mismatch is a bug report, not a crash in a random component.
- Expo Router treats every file in `src/app/` as a route. Helpers, hooks and tests do not
  live there.

## Server state vs client state

| Data | Lives in | Why |
| ---- | -------- | --- |
| Anything the API owns (lists, profile, settings stored server-side) | TanStack Query | cache, dedupe, retries, invalidation, persistence |
| Session status, theme preference, onboarding seen | Zustand (persist with AsyncStorage when needed) | small, synchronous, readable outside React |
| Form drafts | React Hook Form | local, discarded on submit |
| Tokens | refresh in SecureStore, access in a closure in the API client | never in a store, never in AsyncStorage |

Copying query data into a store is the most common smell: it creates two sources of truth.
Derive in a selector (`select` in `useQuery`) instead.

## Query keys and invalidation

- One `xKeys` object per feature: `{ all: ["projects"], detail: (id) => ["projects", id] }`.
- Mutations invalidate the narrowest key that changed; optimistic updates only where the UI
  would otherwise feel broken (toggles, reordering), always with rollback in `onError`.
- On sign-out and on session end, `queryClient.clear()`: one user's cache is never shown to
  the next, and the persisted copy goes with it.

## Lists and performance

- `FlatList` (or FlashList for long, heterogeneous lists) with `keyExtractor` and `renderItem`
  defined outside the component or memoized; rows are their own components.
- Images through `expo-image` (caching, placeholders) once the app shows remote images.
- Avoid inline objects in hot rows; measure with the React DevTools profiler before adding
  `memo` anywhere else.

## Navigation shape (Expo Router)

```
src/app/_layout.tsx        Stack with Stack.Protected guards, providers, ErrorBoundary
src/app/sign-in.tsx        signed-out only
src/app/(app)/_layout.tsx  signed-in stack (or Tabs) with themed headers
src/app/(app)/index.tsx    first signed-in screen
src/app/(app)/projects/[id].tsx   dynamic route; typed with experiments.typedRoutes
```

Deep links resolve to the same files (`acme://projects/42`). A guard that is false removes
the screens from the navigator, so deep links into `(app)` land on sign-in while signed out.

## i18n option

Add it when a second language is on the roadmap, not before; retrofitting is mechanical.

- `npx expo install expo-localization`, then `i18next` + `react-i18next`.
- Strings in `src/i18n/<lang>.json`, keys by feature (`auth.signIn.title`); the device locale
  from `getLocales()[0].languageCode` picks the language, with a user override in a store.
- Dates and numbers with `Intl` (Hermes ships it); never concatenate translated fragments.
- Store listings, permission strings (`ios.infoPlist` via `locales` in app config) and push
  copy are translated too.
- Test: render key screens with the longest language and the largest font size.
