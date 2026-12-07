---
name: react-native-blueprint
description: Use when creating, structuring, reviewing or migrating a production React Native app with Expo and TypeScript - a new app from scratch, Expo Router routes and layers (routes, features, services, stores), a TanStack Query API client with token refresh, expo-secure-store, OAuth with expo-auth-session, offline cache, push with expo-notifications, app.config.ts with variants, EAS environment variables, error reporting, accessibility, i18n, Jest and React Native Testing Library, Maestro e2e, GitHub Actions, EAS Build, EAS Submit and EAS Update with runtime versions, store privacy labels and permission strings, README and runbook; a mobile design system with tokens, font scaling, dark mode and atomic design; architecture decisions and ADRs (managed vs prebuild, Expo Router vs React Navigation, server vs client state, offline-first, monorepo with web, native modules); or moving a React Native CLI app to Expo, class components to hooks, prop drilling to stores and queries, and Expo SDK upgrades.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: en
  summary: Build, design, decide and migrate an Expo + TypeScript app from one tested blueprint - Expo Router, TanStack Query with token refresh, secure storage, offline cache, push, EAS Build/Submit/Update with fingerprint runtime versions, design tokens and ADRs.
  tags:
  - react-native
  - expo
  - expo-router
  - typescript
  - eas
  - eas-build
  - eas-update
  - tanstack-query
  - zustand
  - react-hook-form
  - zod
  - secure-store
  - push-notifications
  - offline
  - design-system
  - atomic-design
  - accessibility
  - jest
  - testing-library
  - maestro
  - github-actions
  - app-store
  - google-play
  - adr
  - migration
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# React Native (Expo) Production Blueprint

One skill, four modes. Pick the mode from the request, then follow only its section:

| The person wants to… | Mode |
| -------------------- | ---- |
| start a new app, or bring one up to store-ready production grade | [1. Build](#mode-1-build) |
| create or fix tokens, components, dark mode, accessibility | [2. Design system](#mode-2-design-system) |
| choose between options, or record a choice | [3. Decide](#mode-3-decide) |
| leave the RN CLI, modernize old code, upgrade the SDK | [4. Migrate](#mode-4-migrate) |

The starter was run on 2026-12-02 with **Expo SDK 58.1, React Native 0.88.1, React 19.3,
Expo Router 58, TanStack Query 5.108, Zod 4.6, Jest 30 with jest-expo and React Native Testing
Library 14, TypeScript 6.0** (the version the SDK template pins). What was run, what was only
read, and what was not checked: [verified-facts.md](references/verified-facts.md).

## Before any mode: read the project

1. `package.json`: the `expo` version (none means RN CLI), router (`expo-router` or
   `@react-navigation/*`), state and data libraries, test runner. `npx expo-doctor` if Expo.
2. Are `ios/` and `android/` committed? Committed and hand-edited means a bare app; ignored
   or absent means Continuous Native Generation (managed).
3. `app.json` / `app.config.ts` and `eas.json`: variants, channels, `runtimeVersion`.
4. In an existing app its conventions win for code you touch; this blueprint is the target
   you move towards, one change at a time (Mode 4).

Done when you can state: SDK and RN version, managed or bare, router, where server data is
fetched, where tokens are stored, how builds and updates ship today.

## The stack and why

| Concern | Choice | Why | Pick the alternative when |
| ------- | ------ | --- | ------------------------- |
| Framework | Expo, managed (CNG): `ios/` and `android/` generated, not committed | SDK upgrades are a version bump plus config plugins; EAS builds without a Mac | a native SDK has no config plugin and you must hand-edit native files ([decisions](references/decisions.md#managed-cng-or-committed-native-folders)) |
| Navigation | Expo Router, `src/app/` | the Expo docs recommend it for Expo projects; typed routes, deep links and web URLs for free; `Stack.Protected` for auth | a large existing React Navigation tree: keep it, it is what the router runs on |
| Server state | TanStack Query + `api.request(path, zodSchema)` | cache, retries, refetch on foreground, persisted cache for offline reads | - |
| Client state | Zustand, tiny stores (session status, preferences) | no providers, readable outside React (the API client ends the session) | - |
| Styling | `StyleSheet` + typed tokens + `useColorScheme` | zero build plugins, types catch a wrong token, no Tailwind/Babel version coupling on SDK upgrades | a team fluent in Tailwind sharing classes with a web app: NativeWind ([decisions](references/decisions.md#stylesheet--tokens-or-nativewind)) |
| Forms | React Hook Form + `zodResolver` | uncontrolled inputs, one schema validates and normalizes | - |
| Auth | short access token in memory, rotating refresh token in `expo-secure-store` | Keychain/Keystore, never AsyncStorage; single-flight refresh on 401 | OAuth/OIDC provider: `expo-auth-session` with PKCE ([auth-and-data](references/auth-and-data.md#oauth-with-expo-auth-session)) |
| Tests | Jest (`jest-expo`) + React Native Testing Library; Maestro e2e | the Expo docs ship both; Maestro flows are YAML and run on EAS Workflows | Detox when you need gray-box sync with a JS test runner ([testing](references/testing.md#maestro-or-detox)) |
| Delivery | EAS Build, Submit, Update; `runtimeVersion: { policy: "fingerprint" }` | an update can only reach binaries whose native layer matches | - |

## Architecture (all modes)

```
src/app/                 routes only: _layout.tsx (providers, auth guard, ErrorBoundary), screens
src/features/<x>/        api.ts (query + mutation hooks), schema.ts (Zod), organisms (forms, lists)
src/components/atoms|molecules|templates/   domain-free UI, tokens only
src/services/            api-client (refresh, error model), api (wired instance), token-storage,
                         query-client (persist, foreground refetch), notifications, error-reporting
src/stores/              Zustand, client state only
src/theme/               tokens.ts, useTheme.ts
app.config.ts · eas.json · .maestro/ · __tests__/
```

Dependency rule: `app → features → components | services | stores | theme`; services may write
to stores; nothing imports `app/`, and features do not import each other. Full rules and
the i18n option: [architecture.md](references/architecture.md).

## Mode 1: Build

Start from [templates/starter/](templates/starter/), verified with lint, typecheck, 19 Jest
tests, `expo-doctor` (20/20), Android and web exports and an Android prebuild. Copy it, rename
`acme` (slug, scheme, bundle ids), and replace `projects` with the real domain. Each step ends
on a check you run.

1. **Scaffold.** Copy the starter, `npm install`, `cp .env.example .env`. Done: `npm run check`
   and `npx expo-doctor` exit 0.
2. **Config and variants.** `app.config.ts` derives name, scheme and bundle id from
   `APP_VARIANT`; `eas.json` maps profiles to EAS environments and channels; `eas init` gives
   `EAS_PROJECT_ID`. Done: `APP_VARIANT=production npx expo config --type public` shows the
   production id, `runtimeVersion.policy: fingerprint` and the updates URL.
3. **Env.** Public values as `EXPO_PUBLIC_*`, validated in `src/env.ts`; cloud values with
   `eas env:set`. Secrets never enter the app. Done: an invalid `EXPO_PUBLIC_API_URL` fails
   at startup with a Zod message naming it.
4. **Navigation.** Routes in `src/app/`, groups for signed-in areas, `Stack.Protected` for the
   guard. Done: a signed-out user cannot reach `(app)` by deep link (test it with
   `npx uri-scheme open acme-development://` on a simulator).
5. **API client and auth.** Keep `services/api-client.ts` (error model, Zod-parsed responses,
   single-flight refresh, rotation) and `token-storage.ts`. Server contract and OAuth:
   [auth-and-data.md](references/auth-and-data.md). Done: the api-client tests pass, including
   three parallel 401s → one refresh, and failed refresh → session end.
6. **First feature.** `features/<x>/api.ts` with query keys, `schema.ts`, an organism that
   renders loading, error-with-retry, empty and list states. Done: each state renders in a test
   or on a simulator; FlatList callbacks are stable (defined outside render).
7. **Forms.** RHF + `zodResolver`, `FormField` molecule, server errors mapped to text. Done:
   a test proves invalid input is not submitted and normalized values are.
8. **Offline and caching.** Persisted query cache (`gcTime` ≥ `maxAge`), refetch on
   foreground, `retry` skips 4xx. Writes offline: [auth-and-data](references/auth-and-data.md#offline).
   Done: in airplane mode the last list still renders after a cold start.
9. **Push.** `services/notifications.ts`; ask permission after a user action that needs it,
   send the token to the API, handle taps with a route. Done: a push from the Expo push tool
   reaches a physical device and the tap opens the right screen.
10. **Errors and observability.** Route `ErrorBoundary` + `reportError`; wire Sentry or similar
    following [release-and-operations.md](references/release-and-operations.md#error-reporting).
    Done: a forced render error shows the fallback and reaches the reporter with release and
    update id, no tokens or form values.
11. **Accessibility and i18n.** Mode 2 checklist on every screen; strings through i18n if more
    than one language is planned. Done: VoiceOver/TalkBack read every control with its role,
    and the largest font size breaks no screen.
12. **Tests.** Unit and component tests in `__tests__/*-test.ts(x)`, a Maestro flow per
    critical journey. [testing.md](references/testing.md). Done: `npm test` passes;
    `maestro test .maestro/` passes on a preview build.
13. **CI.** `.github/workflows/ci.yml`: check, doctor, export; on main, EAS preview build and
    update. Done: the workflow passes on a pull request; `EXPO_TOKEN` is a repo secret.
14. **Store release.** EAS Build production, EAS Submit, store listing, privacy labels and
    permission strings from the checklist in [release-and-operations.md](references/release-and-operations.md#store-checklist).
    Done: a build is in TestFlight and the Play internal track, and the checklist is ticked.
15. **OTA updates.** `eas update` per channel, rollout, rollback. Done: a JS change reaches the
    preview build, and a change with a new native module refuses to (different fingerprint).
16. **Hand-off.** README (run, scripts, layout, environments) and runbook (release, update,
    rollback, native change, incident). Done: someone new runs the app from the README alone.

Report at the end: commands run with exit codes, and the steps that need a device or EAS
account that you could not run. A step without its check is reported as not done.

## Mode 2: Design system

Read [design-system.md](references/design-system.md) and follow its order: tokens in
`src/theme/tokens.ts` (color roles on a 60-30-10 budget for light and dark, type scale with
font scaling caps, 4-point spacing, radii, elevation that works on both platforms, `minTouch`),
`useTheme()` on `useColorScheme`, then atoms → molecules → organisms → templates → screens,
each with its accessibility contract. The starter's `theme/`, `atoms/`, `molecules/FormField`
and `templates/Screen` are the reference; `__tests__/design-system-test.tsx` checks contrast.

Done when: no component holds a raw color, font size or spacing number; every pressable has
`accessibilityRole`, a label and a 48-point target (or `hitSlop`); contrast tests pass for both
schemes; the checklist at the end of design-system.md is ticked; screenshots exist in light,
dark and the largest font size.

## Mode 3: Decide

For questions like "managed or bare?", "Expo Router or React Navigation?", "do we need
offline-first?" or "share code with the web app?":

1. Read the matching section of [decisions.md](references/decisions.md).
2. Write down the forces with numbers (users offline, native SDKs required, release cadence,
   team, web share).
3. Compare at least two options plus "do nothing" on cost to build, run and undo.
4. Recommend one, and name the signal that would make you revisit it.
5. Record it with [templates/adr-template.md](templates/adr-template.md) as
   `docs/adr/NNNN-<slug>.md`.

Done when the ADR names the decision, the rejected options with reasons, the consequences
(including store-review and update impact) and a revisit trigger. Decisions that change
cost, data handling or permissions are proposed to the person, not applied silently.

## Mode 4: Migrate

Read [migration.md](references/migration.md). The shape of every migration:

1. Baseline: versions, a green build on both platforms, and characterization tests (Jest for
   logic, one Maestro flow per critical journey) that pin today's behavior. Copy
   [templates/migration-tracker.md](templates/migration-tracker.md).
2. One screen, one module or one SDK step per change. Old and new paths coexist.
3. After each move: tests pass, a preview build installs and opens, the tracker row is ticked.
   Then delete the old code.
4. SDK upgrades go one major at a time with `npx expo install expo@^<next> --fix`, the
   changelog read first, and a new build (the fingerprint changes).

Done when the tracker has no open rows, the old path (RN CLI scripts, class components,
drilled props) is gone, and the characterization tests still pass.

## Gotchas found while testing this blueprint

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| `z.email().trim()` rejects `"  ana@x.com "` | Zod 4 runs the format check before the trim overwrite | `z.string().trim().toLowerCase().pipe(z.email())` |
| ESLint `import/namespace`: `AndroidImportance` not found in `Notifications` | eslint-plugin-import cannot follow enums through `export *` | import the enum by name from `expo-notifications` |
| prebuild warns "userInterfaceStyle: Install expo-system-ui" | Android dark mode needs that module | `npx expo install expo-system-ui` (in the starter) |
| old examples call `render(...)` without `await` | SDK 58 asks for RNTL 14, whose `render` the Expo docs await | `await render(...)` and `await fireEvent.*(...)`; awaiting is harmless if a call is sync |
| `npx expo install x "--" --dev` (the documented Windows form) still put x in `dependencies` under Windows PowerShell 5.1 | the shell swallows the `--` separator | move the entries to `devDependencies` by hand, or run the command from cmd or bash |
| `npm install` skips devDependencies | `NODE_ENV=production` in the shell | unset it before installing |
