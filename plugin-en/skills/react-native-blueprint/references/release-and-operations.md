# Release and operations

## Builds, updates and runtime versions

A shipped app has two layers: the **native layer** inside the binary (store review) and the
**JS/assets layer** that EAS Update can replace. `runtimeVersion` is the contract between them.

| Policy | Runtime version changes when | Use when |
| ------ | ---------------------------- | -------- |
| `fingerprint` (starter) | anything that can affect native code changes (deps with native code, config plugins, app config native fields) | default: makes an incompatible update very unlikely |
| `appVersion` | you bump `version` | the team reliably bumps version on native changes |
| custom string | you edit it | full manual control |

Consequences of `fingerprint`: an SDK upgrade or a new native module forces a new store build
before updates reach users; JS-only changes ship as updates. Check before publishing:
`npx expo-updates fingerprint:generate` locally, or compare with the latest build in EAS.

## Profiles, channels, environments

`eas.json` (starter): `development` (dev client, internal), `preview` (internal testers),
`production` (stores, `autoIncrement` with `appVersionSource: "remote"`). Each profile sets
`environment` (which EAS env vars it receives), `channel` (which updates it receives) and
`APP_VARIANT` (bundle id and name in app.config.ts), so three variants install side by side.

Environment variables:

- `eas env:set --name EXPO_PUBLIC_API_URL --value … --environment production --visibility plaintext`.
- `eas env:pull --environment development` writes `.env.local` for local work.
- `eas update --environment production`: updates need the flag so they embed the same values
  as the build.
- Visibility `secret` is for build-time values (an `NPM_TOKEN`); anything inlined in the bundle
  is public, whatever its visibility.

## Release commands

```sh
eas build --profile production --platform all
eas submit --profile production --platform all        # or: eas build ... --auto-submit
eas update --channel production --environment production --message "fix: …"
```

Rollout and rollback (check the current EAS docs for flags): publish to a percentage first,
watch crash-free sessions and the error rate per update id, then raise; roll back by
republishing the previous update or with the rollback command. Keep one preview build on the
production runtime to test updates before promoting them.

## CI (starter `ci.yml`)

- Every PR: `npm ci`, lint, typecheck, Jest, `expo-doctor`, `expo export` (proves the bundle).
- Push to main: EAS preview build (`--no-wait`) and an update to the `preview` channel.
- Production builds and submits run from a tag or manually; a human approves store releases.
- `EXPO_TOKEN` (robot account access token) is the only secret CI needs.
- EAS Workflows (`.eas/workflows/*.yml`) is the alternative that runs on Expo's runners and
  can skip builds when the fingerprint did not change; Maestro e2e runs there too.

## Error reporting

The starter funnels everything through `services/error-reporting.ts`: route `ErrorBoundary`,
query and mutation caches (5xx and parse errors only). To wire Sentry:

1. `npx expo install @sentry/react-native`, add its config plugin in app.config.ts.
2. `Sentry.init({ dsn, environment: APP_VARIANT, release, dist })` at the top of the root
   layout; wrap the root export with `Sentry.wrap`.
3. Tag events with `Updates.updateId` and `Updates.runtimeVersion` (from `expo-updates`) so
   you can tell which OTA update caused a crash.
4. Upload source maps for builds and for updates (the SDK documents the EAS hooks).
5. `beforeSend` strips tokens, emails and form values. A DSN is public by design; it is not a secret.

## Store checklist

Apple App Store:

- [ ] Bundle id, version, build number (auto-incremented), icons, splash, screenshots per device class.
- [ ] Privacy nutrition labels match what the app and its SDKs collect (analytics, crash
      reporting, push tokens, contact info).
- [ ] Privacy manifest: required-reason APIs declared (Expo modules ship their own; third-party
      SDKs must too; add yours under `ios.privacyManifests`).
- [ ] Every permission has a purpose string that says why, in the app's language
      (`NSCameraUsageDescription`, etc., set through each module's config plugin).
- [ ] App Tracking Transparency prompt only if you track across apps.
- [ ] Account deletion available in-app if accounts can be created in-app.
- [ ] Sign in with Apple if other third-party social logins are offered.
- [ ] Export compliance: `ios.config.usesNonExemptEncryption: false` when only HTTPS is used.
- [ ] Demo account and notes for the reviewer.

Google Play:

- [ ] Application id, `versionCode` auto-incremented, target API level meets the current Play requirement.
- [ ] Data safety form matches the SDKs in the build.
- [ ] Only the permissions you use (check the merged manifest after `npx expo prebuild`);
      background location, SMS and similar need declarations.
- [ ] Notification permission requested at runtime (Android 13+), with a channel per kind.
- [ ] Account deletion link (in-app and on the web).
- [ ] First release to the internal track; first upload of a new app may need to be manual.

Both: privacy policy URL, support contact, age rating questionnaire, content that matches
the listing, and crash-free sessions above your threshold on the preview build.
