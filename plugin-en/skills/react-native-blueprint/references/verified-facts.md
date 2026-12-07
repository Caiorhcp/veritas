# Verified facts

What this blueprint was checked against, how, and what was not checked. When the installed
package's own docs or types disagree with this file, the package wins.

## Versions the starter was tested with (2026-12-02, Windows 11, Node 24.14, npm 11.9)

| Package | Version | How it was checked |
| ------- | ------- | ------------------ |
| expo | 58.1.0 | `expo-doctor` 20/20, `expo export` android + web, `expo prebuild --platform android`, `expo config` |
| react-native / react | 0.88.1 / 19.3.0 | typecheck, Jest, Hermes bundle export |
| expo-router | 58.0.33 | typecheck (`Stack.Protected`, `ErrorBoundaryProps`), web export split per route |
| @tanstack/react-query (+ persist-client, async-storage-persister) | 5.108.4 | typecheck, bundle |
| zod | 4.6.7 | 8 tests through the API client and the sign-in schema |
| react-hook-form / @hookform/resolvers | 7.92.0 / 7.0.10 | 3 component tests |
| zustand | 5.1.0 | typecheck, bundle |
| expo-secure-store, expo-notifications, expo-updates, expo-dev-client, expo-system-ui | SDK 58 line | installed with `npx expo install`, config plugins applied by prebuild |
| jest / jest-expo | 30.5 / 58.0.16 | 19 tests pass |
| @testing-library/react-native | 14.1.1 | `await render`, `await fireEvent`, `toBeBusy`, `getByRole(..., { name })` |
| typescript | 6.0.3 (pinned by the SDK 58 template) | `tsc --noEmit`, strict + `noUncheckedIndexedAccess` |
| eslint / eslint-config-expo | 9.39 / 58.0.4 | `expo lint` (flat config) |

Commands run on the starter, all exit 0: `npm install`, `npx tsc --noEmit`, `npx expo lint`,
`npx jest --ci` (19 tests), `npx expo-doctor`, `npx expo export --platform android` (Hermes
bundle 3.6 MB), `npx expo export --platform web`, `npx expo prebuild --no-install --platform
android` (applicationId `com.acme.mobile` with `APP_VARIANT=production`), and
`npx expo config --type public` showing `runtimeVersion.policy: fingerprint` and the updates URL.

## Read in the official Expo docs (2026-12-02)

- SDK 58 targets React Native 0.88 and React 19.3, minimum Node 22.13; Android 7+, iOS 16.4+
  (Expo SDK reference, versions table).
- Expo Router is "recommended for Expo projects" and included in `create-expo-app` by default;
  React Navigation is the alternative (Navigation guide).
- jest-expo needs Jest 30 from SDK 58; router tests need RNTL 14; `-test.ts(x)` suffix is
  recognized; the docs recommend Maestro e2e over UI snapshots (Unit testing guide).
- `runtimeVersion` policies `appVersion` and `fingerprint`, custom strings, platform-specific
  values; fingerprint changes whenever native runtime inputs change (Runtime versions page).
- EAS environments `development`, `preview`, `production`; visibility plain text, sensitive,
  secret; `environment` in build profiles; `eas update --environment`; `eas env:pull`;
  client-side values are public whatever their visibility (Environment variables page).
- The docs now also brand EAS as "Expo Services" (Expo Build, Expo Update, Expo Workflows);
  the CLI is still `eas`.

## Not verified

- **Anything on a device or simulator**: no app launch, no navigation, SecureStore, push,
  deep links, VoiceOver/TalkBack, font scaling or dark mode were exercised.
- **Maestro flow** `.maestro/sign-in.yaml`: written, never run (needs a build and a simulator).
- **EAS cloud**: no `eas init`, `eas build`, `eas submit`, `eas update`, rollout or rollback was
  run (needs an Expo account). `eas.json` fields `appVersionSource`, `autoIncrement`, `channel`,
  `environment`, `developmentClient` and `submit.*.ascAppId/track` are from memory and the
  env-vars page, not validated by the CLI. The `cli.version` floor (`>= 16.0.0`) is a guess.
- `eas update:rollback`, `--rollout-percentage` and `npx expo-updates fingerprint:generate`
  command names: from memory.
- **GitHub Actions workflow**: not run on GitHub. `actions/checkout@v5`, `actions/setup-node@v5`
  and `expo/expo-github-action@v8` versions are from memory.
- `npx uri-scheme open` for deep-link checks: from memory.
- **iOS prebuild**: not run (Windows host; CocoaPods unavailable).
- Whether Jest resolves `@/` without the explicit `moduleNameMapper`: not tested; the mapper is
  in the starter.
- Sentry steps (config plugin, `Sentry.wrap`, source-map upload for updates): from memory, not installed.
- `expo-auth-session` PKCE flow, `expo-apple-authentication`, `onlineManager` + NetInfo snippet,
  persisted paused mutations: not installed or run.
- Store rules (Sign in with Apple when other social logins exist, in-app account deletion,
  privacy manifests, Play target API level, data safety): policy summaries from memory; check
  the current Apple and Google guidelines before submitting.
- Monorepo/Metro workspace support details and NativeWind version coupling: not tested here.
- `expo-image`, FlashList, Detox: mentioned as options, not evaluated.

## Other versions

- **SDK 57 / RN 0.86**: the same code; Jest 29 + RNTL 13 work for non-router tests; RNTL 13
  `render` is sync (awaiting it is harmless).
- **SDK 53-56**: `Stack.Protected` arrived in SDK 53; before that, redirect from a group
  `_layout.tsx` with `<Redirect href="/sign-in" />`. Notification handler fields
  `shouldShowBanner`/`shouldShowList` replaced `shouldShowAlert` in recent SDKs.
- **Zod 3**: `z.email()` becomes `z.string().email()`, `z.iso.datetime()` becomes
  `z.string().datetime()`; `@hookform/resolvers` v3+ supports both.
- **TypeScript 7**: not the SDK 58 template default; test `tsc` before switching.
