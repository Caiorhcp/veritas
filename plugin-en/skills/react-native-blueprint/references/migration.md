# Migration

Every migration keeps `main` releasable. Small steps, each one verified on a build, each one
reversible until the old path is deleted.

## Baseline (before the first change)

1. Record versions: React Native, Expo SDK (if any), React, navigation, state, test runner, Node.
2. Green builds on both platforms from a clean clone; write down how long they take.
3. Characterization tests: Jest for logic you will move, one Maestro flow per critical journey
   (sign-in, the main create flow, payment if any). They pin today's behavior, bugs included.
4. Crash-free sessions and top errors from the current reporter, to compare after.
5. Copy `templates/migration-tracker.md` and fill the baseline section.

## React Native CLI → Expo (prebuild)

1. `npx install-expo-modules@latest` adds the `expo` package to the existing native projects.
   The app still builds as before. Ship it.
2. Move dependencies to SDK-compatible versions with `npx expo install --check` (then `--fix`).
3. Replace community modules with Expo ones only where it pays (camera, file system, secure storage).
4. Express every hand edit in `ios/` and `android/` as app config or a config plugin. Keep a
   list: permission strings, schemes, Gradle and Podfile tweaks, entitlements, Firebase files.
5. Generate into a scratch branch with `npx expo prebuild --clean` and diff against the old
   native folders until only expected differences remain.
6. Switch the build to EAS (or keep local builds) on the generated projects; then git-ignore
   `ios/` and `android/`. That is the CNG cut-over: one PR, easy to revert.
7. Optional later: Expo Router (below), EAS Update (needs `expo-updates` and a new build).

## Class components → function components with hooks

One component per PR, leaf components first.

- `state` → `useState`/`useReducer`; `componentDidMount` + `componentWillUnmount` → one `useEffect`
  with cleanup; `componentDidUpdate` → effects with explicit dependencies.
- Data loading in lifecycle methods does not become `useEffect` + `fetch`: it becomes a
  feature query hook (next section).
- Error boundaries stay classes (or use the router's `ErrorBoundary` export).
- Verify with the component's characterization test before deleting the class.

## Prop drilling and ad-hoc fetching → stores and queries

1. Find what is drilled: server data or client state. Most drilled props are server data.
2. Server data → a `features/<x>/api.ts` query hook with a key; consumers call the hook directly.
   Remove the prop from the middle layers one level at a time.
3. Client state shared by distant screens → a small Zustand store with selectors.
4. Context stays for dependency injection (theme, a client instance), not for changing data.
5. Delete each prop once no component passes it.

## React Navigation → Expo Router

1. Install Expo Router and point `main` at `expo-router/entry`; start with the root layout
   rendering the existing navigator inside one route if the tree is large.
2. Move one navigator at a time into `src/app/` files; screen components move unchanged.
3. Replace `navigation.navigate("Name", params)` with typed `router.push("/path")` and the
   linking config with the file structure. Re-test every deep link in the old config.
4. Auth flows become `Stack.Protected` guards.

## Expo SDK upgrades

One major at a time (57 → 58, never 55 → 58 in one step).

1. Read the SDK changelog and the upgrade notes of every library you use with native code.
2. `npx expo install expo@^58.0.0 --fix`, then `npx expo-doctor` until it is clean.
3. Upgrade the test stack the SDK asks for (SDK 58: Jest 30 and RNTL 14 for router tests).
4. Regenerate native projects (`npx expo prebuild --clean` if you run it locally); review
   config plugin changes.
5. New development build, run the Maestro suite, then a preview build for testers.
6. The fingerprint changed: users get the new JS only with the new store build. Keep the
   previous runtime's channel alive for hotfixes until adoption is high.

## Done

The tracker has no open rows; the old path (RN CLI scripts, committed native folders if
migrated, class components, drilled props) is deleted; characterization tests and Maestro
flows pass; crash-free sessions are not worse than the baseline.
