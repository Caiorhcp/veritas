# Scales — code per stack

Supporting file for the `type-and-spacing` guide. Example values for a system
(ratio 1.25, base 16). A public page changes the ratio; the rest stays.

## Vite and Next.js — Tailwind v4

Tailwind already ships spacing on the 4 grid (`--spacing: 0.25rem`) and
breakpoints. The project declares only what is its own, in the same `@theme` as the
colours:

```css
@theme {
  --font-sans: "Font Name", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Heading Font Name", ui-serif, Georgia, serif;

  --text-xs: 0.8125rem;   /* 13 */
  --text-sm: 0.875rem;    /* 14, label and caption */
  --text-base: 1rem;      /* 16, body */
  --text-lg: 1.25rem;     /* 20 */
  --text-xl: 1.5625rem;   /* 25 */
  --text-2xl: clamp(1.56rem, 1.238rem + 1.333vw, 2.44rem); /* 25 → 39 */
  --text-3xl: clamp(2rem, 1.443rem + 2.286vw, 3.5rem);     /* 32 → 56 */

  --radius-sm: 0.375rem;  /* field, button */
  --radius-md: 0.75rem;   /* card */
  --radius-full: 9999px;  /* pill, avatar */

  --shadow-1: 0 1px 2px rgb(14 22 29 / 0.08);
  --shadow-2: 0 6px 20px rgb(14 22 29 / 0.10);
}
```

In Next.js, the font comes from `next/font` and enters through the variable:
`--font-sans: var(--font-text), ui-sans-serif, system-ui, sans-serif;`.

Component: `text-base`, `text-3xl font-display`, `p-4`, `gap-6`, `rounded-md`,
`shadow-1`. Forbidden: `text-[15px]`, `p-[13px]`, `rounded-[10px]`.

Touch target: `min-h-11 min-w-11` (44px) on an icon button.

## CSS without Tailwind

The same values as custom properties (`--fs-base`, `--space-4`, `--radius-md`...) on
`:root`, and the component with `var(--...)`.

## React Native / Expo

`src/theme/scale.ts`:

```ts
export const font = { xs: 13, sm: 14, base: 16, lg: 20, xl: 25, '2xl': 31, '3xl': 39 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48, 16: 64 } as const;
export const radius = { sm: 6, md: 12, full: 9999 } as const;
export const minTarget = 44; // 48 on Android: Platform.select({ android: 48, default: 44 })
```

- `fontSize` in dp, `allowFontScaling` on (the default). On a heading that breaks the
  layout at maximum size, `maxFontSizeMultiplier={1.5}` on that `Text`, not on the
  screen.
- `lineHeight` in RN is absolute: `font.base * 1.5`, not `1.5`.
- A small target: `hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}` on the
  `Pressable`, until it reaches 44 (or 48).
- Shadow: `elevation` on Android and `shadow*` on iOS, both read from a single
  token, through `Platform.select`.

## Django templates

Custom properties in `base.html` next to the colour ones, or the `@theme` above if
the project uses Tailwind. The font lives in `static/fonts/` with `@font-face` and
`font-display: swap`. The component uses only `var(--...)` or the scale's classes.
