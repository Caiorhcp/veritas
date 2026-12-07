# Migration tracker: <app>

Goal: <e.g. RN CLI to Expo CNG; classes to hooks; drilled props to queries; SDK 57 to 58>
Started: YYYY-MM-DD · Owner: <name> · Rule: main produces an installable build after every row.

## Baseline (fill before the first change)

- [ ] Versions: RN ____ · Expo SDK ____ · React ____ · navigation ____ · state ____ · Node ____
- [ ] Clean-clone builds pass: iOS (time ____) · Android (time ____)
- [ ] Characterization tests: Jest for moved logic; Maestro flows for: ____
- [ ] Crash-free sessions ____ % and top 3 errors recorded (source: ____)

## Native layer (RN CLI → Expo CNG)

- [ ] `install-expo-modules` added; app builds and ships unchanged
- [ ] `npx expo install --check` clean
- [ ] Every hand edit in `ios/` / `android/` listed and expressed in app config or a plugin (left: ____)
- [ ] `expo prebuild --clean` diff reviewed: only expected differences
- [ ] Builds from generated projects (EAS or local) pass; folders git-ignored
- [ ] `expo-updates` + runtime version policy set; first update reached a preview build

## SDK upgrades (one major per row)

| From → To | Changelog read | `expo install --fix` | doctor clean | tests | dev build | Maestro | preview build | store build |
| --------- | -------------- | -------------------- | ------------ | ----- | --------- | ------- | ------------- | ----------- |
| 57 → 58 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Screens

| Screen | Component | Critical | Char. test | Class → hooks | Fetch → query hook | Drilled props removed | Form → RHF + Zod | Tokens only | Route file | Old code deleted |
| ------ | --------- | -------- | ---------- | ------------- | ------------------ | --------------------- | ---------------- | ----------- | ---------- | ---------------- |
| Projects | ProjectsScreen.js | yes | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Log

| Date | Change | PR | Build / update id | Result / incident |
| ---- | ------ | -- | ----------------- | ----------------- |
