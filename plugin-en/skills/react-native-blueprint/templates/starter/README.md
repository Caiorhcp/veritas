# Acme Mobile

Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router · TanStack Query · Zustand.

## Run

```sh
npm install
cp .env.example .env          # set EXPO_PUBLIC_API_URL
npx expo start                # press i / a, or scan with a development build
```

Expo Go cannot load this app once native modules outside Expo Go are added; build a
development client once per native change: `eas build --profile development --platform ios`.

## Scripts

| Script | What it does |
| ------ | ------------ |
| `npm run check` | lint + typecheck + unit tests (what CI runs first) |
| `npm run doctor` | `expo-doctor`: dependency and config health |
| `npx expo export --platform android` | builds the JS bundle, no native toolchain needed |
| `maestro test .maestro/` | e2e on a simulator with a preview or development build |

## Layout

```
src/app/            routes only (Expo Router): compose features, no fetch, no business rules
src/features/<x>/   query/mutation hooks (api.ts), schemas, feature organisms
src/components/     atoms → molecules → templates; domain-free, tokens only
src/services/       api client, token storage, query client, notifications, error reporting
src/stores/         Zustand, client state only (session status, preferences)
src/theme/          tokens and useTheme
```

## Environments

| Variant | Bundle id | EAS environment | Update channel |
| ------- | --------- | --------------- | -------------- |
| development | com.acme.mobile.development | development | development |
| preview | com.acme.mobile.preview | preview | preview |
| production | com.acme.mobile | production | production |

Values live in Expo environment variables (`eas env:set`, `eas env:pull --environment development`
for local). `EXPO_PUBLIC_*` ends up in the bundle: public values only.

## Runbook

- **Release a binary**: `eas build --profile production --platform all`, then
  `eas submit --profile production --platform all`. Store review applies.
- **Ship a JS-only fix**: `eas update --channel production --environment production --message "<what>"`.
  It reaches only binaries with the same runtime version (fingerprint policy).
  Start with a rollout: `eas update ... --rollout-percentage 10`, watch crash-free sessions, then raise it.
- **Roll back an update**: `eas update:rollback` (or republish the previous update group to the channel).
- **Native change** (new native module, SDK upgrade, config plugin change): the fingerprint
  changes, so an update cannot reach old binaries. Ship a new build first.
- **Rotate secrets**: the app holds no secrets. Rotate API-side keys; revoke refresh tokens
  server-side to force sign-out.
- **First incident**: check the error reporter for the release and update id, roll back the
  update if it is the cause, otherwise hotfix + update, and write down what happened.
