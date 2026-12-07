# Auth, API client, offline and push

## The API contract the starter expects

| Endpoint | Body | Success | Failure |
| -------- | ---- | ------- | ------- |
| `POST /auth/sign-in` | `{ email, password }` | `200 { accessToken, refreshToken }` | `401 { error: { code, message } }` |
| `POST /auth/refresh` | `{ refreshToken }` | `200 { accessToken, refreshToken }` (new refresh token every time) | `401` → the app signs out |
| any other route | JSON | JSON parsed with the route's Zod schema | `{ error: { code, message } }` |

Server side, per the Veritas API blueprints: access token valid 5 to 15 minutes; refresh
tokens stored hashed, rotated on every use, and **reuse of an old refresh token revokes the
whole family** (that is how a stolen token is detected). Sign-out revokes server-side too.

## Why tokens are split

- Access token in a closure inside `createApiClient`: never persisted, gone when the process dies.
- Refresh token in `expo-secure-store` (iOS Keychain, Android Keystore-backed), with
  `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` so it does not migrate to another device via backup.
- AsyncStorage is plain files: never tokens, never personal data you would not show on screen.
- Web has no secure storage; the starter keeps the web session in memory. A real web target
  should use an httpOnly cookie session instead of bearer tokens.

## The refresh flow

1. A request returns 401 (not on `/auth/*`).
2. `refresh()` starts once; concurrent 401s await the same promise (single flight).
3. Success: new access token in memory, new refresh token in SecureStore, the original request
   is retried once.
4. Failure: SecureStore cleared, `onSessionEnd` clears the query cache and sets the session
   store to `signedOut`; `Stack.Protected` swaps to sign-in.

At startup `restoreSession()` runs the same refresh; the root layout renders nothing until it
settles, so the native splash stays visible and no signed-in screen flashes.

## OAuth with expo-auth-session

For "Sign in with Google/Microsoft/your IdP":

- `npx expo install expo-auth-session expo-crypto expo-web-browser`.
- Authorization Code + PKCE, the app as a public client (no client secret in the app, ever).
  `useAuthRequest` with `makeRedirectUri({ scheme })`; the `scheme` comes from app.config.ts,
  so each variant has its own redirect URI to register with the provider.
- Exchange the code **on your API** (or with PKCE directly if the IdP allows public clients),
  then issue your own access/refresh pair. The app stores only your tokens, not the IdP's.
- Sign in with Apple is required by App Store rules when you offer other third-party social
  logins on iOS (check the current guideline): `expo-apple-authentication`.
- Development builds, not Expo Go, for redirect testing that matches production.

## Errors the UI shows

| `ApiError` | User sees | Reported |
| ---------- | --------- | -------- |
| `status 0, NETWORK` | "No connection" + retry; cached data stays on screen | no |
| 401 after failed refresh | sign-in screen | no |
| 403, 404, 409, 422 | specific text from `code` | no |
| 5xx, Zod parse error | generic error + retry | yes (`reportError`) |

## Offline

Reads (in the starter): the query cache persists to AsyncStorage through
`PersistQueryClientProvider`; `gcTime` must be at least the persister `maxAge`, and the
persister key should change (`buster`) when the cached shape changes in a release.

Network awareness: TanStack Query in React Native assumes online. To pause queries and
mutations while offline, connect `onlineManager` to `@react-native-community/netinfo`
(or `expo-network`):

```ts
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((s) => setOnline(!!s.isConnected)),
);
```

Writes while offline: start with "block and explain" (disable the submit, show why). Queue
writes only when the product needs it; then use mutation `scope`, persisted paused mutations
with `setMutationDefaults`, and idempotency keys on the API so a replay never duplicates.
True offline-first (local database as the source of truth, sync engine) is an architecture
decision: [decisions.md](decisions.md#offline-first).

## Push notifications

- `services/notifications.ts`: foreground handler, Android channel, permission, Expo push token
  (needs `projectId`, set by `eas init`). Push needs a physical device and a development or
  release build; Expo Go and simulators are not a test.
- Ask after a user action that makes the value obvious ("notify me when the export is ready"),
  never at first launch. A denied iOS prompt cannot be shown again; link to Settings instead.
- Send `{ token, platform, deviceId }` to the API after sign-in; delete it on sign-out.
- Tap handling: put a route in the payload (`data.url`) and navigate with `router.push`
  from a `addNotificationResponseReceivedListener` in the root layout; also read
  `getLastNotificationResponseAsync()` for cold starts.
- Push credentials (APNs key, FCM V1 service account) are managed by `eas credentials`.
- Payloads carry ids, not personal data: lock screens are public.
