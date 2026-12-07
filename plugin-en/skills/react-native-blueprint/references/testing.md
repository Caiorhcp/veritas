# Testing

## The pyramid for a mobile app

| Level | Tool | What it proves | Where |
| ----- | ---- | -------------- | ----- |
| Unit | Jest (`jest-expo` preset) | pure logic: API client, schemas, mappers, token math | `__tests__/*-test.ts` |
| Component | React Native Testing Library | a feature organism renders states and calls the right handler | `__tests__/*-test.tsx` |
| Route | `expo-router/testing-library` (`renderRouter`) | guards and deep links resolve to the right screen | optional, per critical guard |
| E2E | Maestro | a real build on a simulator: sign-in, the money path, push tap | `.maestro/*.yaml` |
| Manual | device matrix | push, biometrics, camera, store builds | release checklist |

The jest-expo preset recognizes `-test.ts(x)` files; it mocks the native side of Expo modules,
so code that needs real native behavior (SecureStore, notifications) is tested through a
seam (the starter passes `storage` and `fetchFn` into `createApiClient`).

## Rules

- Query by what the user perceives: `getByRole("button", { name })`, `getByLabelText`,
  `getByText`. A test that needs `testID` is a hint the control lacks an accessible name
  (Maestro is the exception: ids are stable selectors there).
- Organisms take data and callbacks as props (`SignInForm({ onSubmit })`); screens wire the
  mutation. The organism test then needs no network mock.
- For hooks that use TanStack Query, render with a fresh `QueryClient({ defaultOptions:
  { queries: { retry: false } } })` per test.
- Snapshot tests only for tokens or pure layout helpers; the Expo docs recommend e2e for UI.
- `await render(...)` and `await fireEvent.*(...)` with RNTL 14 (required by SDK 58 for router tests).
- Mock modules at the seam, not deep inside: `jest.mock("@/services/api")` for a screen test.

## Maestro or Detox

Default: **Maestro**. The Expo docs guide e2e with Maestro on EAS Workflows; flows are YAML,
need no test code in the app, tolerate timing without manual sync, and run on iOS simulators
and Android emulators.

Pick Detox when: the team wants e2e in TypeScript with the same runner as unit tests, needs
gray-box synchronization with the JS thread, or already has a Detox suite. Cost: native build
configuration per platform and more CI time.

## Maestro in practice

- Build: `eas build --profile preview --platform android` (APK on internal distribution) or a
  simulator build for iOS (`ios.simulator: true` in a profile).
- Run: `maestro test .maestro/` with the app installed; the starter's flow signs in and out.
- Stable selectors: `testID` on inputs (`id:` in Maestro), visible text for buttons.
- Test data: a dedicated e2e user on a staging API; reset its state through an API call
  before the flow, never through the UI.
- CI: run on EAS Workflows or a macOS/Linux runner with an emulator; keep the suite under
  ten minutes by testing journeys, not every screen.

## What the starter's 19 tests cover

- `api-client-test.ts` (5): refresh and rotation, single-flight refresh, failed refresh ends
  the session, error body and network failure mapping, schema mismatch rejected.
- `sign-in-form-test.tsx` (3): validation blocks submit, values normalized, server error announced.
- `design-system-test.tsx` (11): five contrast pairs × two schemes ≥ 4.5:1; Button role,
  label, busy state and press blocking.
