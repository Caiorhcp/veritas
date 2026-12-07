# Mobile design system

Order matters: tokens, then theme hook, then components bottom-up. A component written before
its tokens exist ends up with raw values that never get cleaned.

## 1. Color roles (60-30-10)

Define roles, not hues. Each role exists in `light` and `dark` in `src/theme/tokens.ts`.

| Budget | Roles | Used for |
| ------ | ----- | -------- |
| ~60% | `background`, `surface` | screens, cards, inputs |
| ~30% | `text`, `textMuted`, `border` | content, dividers, outlines |
| ~10% | `primary` (+ `onPrimary`) | the one main action per screen, focus, links |
| as needed | `danger`, later `success`, `warning` | states, never decoration |

- Dark mode is its own palette, not an inversion: lower saturation for `primary`, surfaces
  lighter than the background to show depth (shadows barely read on dark).
- Contrast: 4.5:1 for text pairs, 3:1 for borders of inputs and large text. The starter's
  test computes it; add every new pair you introduce.
- `useTheme()` reads `useColorScheme()`; `userInterfaceStyle: "automatic"` in app config and
  `expo-system-ui` on Android make the OS setting reach the app.

## 2. Type

- Five steps are enough to start: caption 12, label 14, body 16, title 22, display 30 (points),
  each with a line height.
- Font scaling stays on (`allowFontScaling` default). Cap only large text with
  `maxFontSizeMultiplier` (the starter: 1.4 display, 1.6 title, 2 elsewhere).
- Layouts must survive the largest accessibility size: no fixed heights on text containers,
  rows wrap, buttons grow vertically (`minHeight`, never `height`).
- Custom fonts with `expo-font` (config plugin embeds them at build time); keep a system
  fallback and test both platforms, since metrics differ.

## 3. Spacing, radii, elevation

- 4-point grid: `xs 4, sm 8, md 12, lg 16, xl 24, xxl 32`. Screen padding `lg`, gaps between
  fields `lg`, inside a control `md`.
- Radii: `sm 6` (chips), `md 10` (buttons, inputs, cards), `lg 16` (sheets), `pill`.
- Elevation tokens carry both Android `elevation` and iOS `shadow*`; use at most two levels.

## 4. Atomic levels

| Level | Examples in the starter | Rules |
| ----- | ----------------------- | ----- |
| Atoms | `AppText`, `Button`, `TextField` | tokens only; own their accessibility props |
| Molecules | `FormField` (label + input + error) | composition of atoms, no data fetching |
| Organisms | `SignInForm`, `ProjectList` (in `features/`) | domain-aware; data via props or feature hooks |
| Templates | `Screen` (safe area, background, keyboard) | layout only, no domain |
| Screens | `src/app/*.tsx` | compose a template and organisms |

When a component takes a fifth boolean prop, split it into variants or compose children.

## 5. Accessibility contract

Every interactive element:

- `accessibilityRole` (`button`, `link`, `switch`, `checkbox`, `header` for titles, `alert`
  for errors) and an `accessibilityLabel` when the visible text is not enough (icon buttons).
- `accessibilityState` for `disabled`, `busy`, `checked`, `selected`, `expanded`.
- Target ≥ 44×44 pt (iOS) and 48×48 dp (Android): `minHeight: minTouch` and `hitSlop` for small icons.
- Errors announced: `accessibilityLiveRegion="polite"` (Android) and `role="alert"`; for
  iOS, also `AccessibilityInfo.announceForAccessibility` on submit failures if needed.
- Grouped content (`accessible` on a row) reads as one item; decorative images get no label.
- Respect reduced motion (`AccessibilityInfo.isReduceMotionEnabled` or Reanimated's
  `useReducedMotion`) for anything beyond a fade.
- Focus order follows reading order; no information by color alone.

## Checklist

- [ ] No raw hex, font size or spacing number outside `theme/` (search for `#` and digits in `style`).
- [ ] Both schemes pass the contrast test; new pairs added to it.
- [ ] Every pressable has role, label, state and a 48-point target.
- [ ] Largest font size: no clipped or overlapping text on key screens.
- [ ] VoiceOver and TalkBack walk each key screen in a sensible order.
- [ ] Safe areas respected on notched devices and Android edge-to-edge.
- [ ] Screenshots of key screens in light, dark and largest font size are attached to the PR.
