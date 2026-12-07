# Type and spacing — scale, grid and touch targets

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

The word that governs this guide is **scale**: text size, space, radius and shadow
come from a short list of steps, defined once as tokens. A value off the scale is
what makes a screen look "almost right".

The tokens live in the same base as the colour tokens ([colors](../colors/GUIDE.md)),
below the atoms ([atomic-design](../atomic-design/GUIDE.md)). **Forbidden:** `px`,
`rem` or a magic number for size, space, radius or shadow inside a component: the
component uses the token.

## Type scale

A base size and a **ratio**. Each step is the previous one times the ratio.

| Use | Ratio | Steps from 16px |
|---|---|---|
| System, dashboard, app | 1.2 to 1.25 | 1.25 → 13 · **16** · 20 · 25 · 31 · 39 |
| Public page, marketing | 1.333 or more | 1.333 → 12 · **16** · 21 · 28 · 38 · 50 · 67 |

- Six or seven steps are enough. Round to whole numbers and freeze them as tokens
  (`text-sm`, `text-base`, `text-lg`... or `fs-1`...`fs-6`).
- Hierarchy comes from **skipping a step**: a heading and body one step apart are
  barely distinguishable.
- An app screen does not need a giant heading; a public page does not need to have
  only two sizes.

### Fluid size on the web

Headings grow with the screen through `clamp(min, base + slope·vw, max)`, between
390px and 1440px wide:

```
slope = (max − min) / (1440 − 390)
base  = min − slope × 390
```

Example, a heading from 32px to 56px: `clamp(2rem, 1.443rem + 2.286vw, 3.5rem)`.
Body text does not need to be fluid. Always `rem` in the `clamp` (never just `vw`):
`vw` alone ignores browser zoom.

## Fonts

- **At most two families**: one for text and interface, another (optional) for
  headings. One family with good weights solves most systems.
- **A pair that contrasts in one thing only**: a serif heading with sans-serif text,
  or two sans-serifs of very different design. Two similar ones look like a mistake.
- The text font needs: Portuguese accents (if the product is in Portuguese),
  legible numbers, at least regular and bold, and a variable version or light files.
- Loading: `next/font` in Next.js; `@fontsource` or a file in `public/` in Vite;
  `expo-font` in Expo; `static/fonts/` in Django. `font-display: swap` and a system
  fallback with similar metrics.
- A paid font or one from a new service is a dependency: it goes through
  `veritas-en:principles`.

## Weight, line height and measure

| Size | `line-height` |
|---|---|
| body (14–18px) | 1.5 to 1.7 |
| subheading (20–28px) | 1.25 to 1.35 |
| large heading (32px+) | 1.05 to 1.2 |

- Weights: regular (400) for text, a medium or semibold (500–600) for labels and
  buttons, bold (700) for headings. Three weights per family.
- **Measure**: a paragraph between 45 and 75 characters per line
  (`max-width: 65ch` is the shortcut). Full-width text on a wide screen is tiring.
- A short heading over several lines: `text-wrap: balance`. A paragraph:
  `text-wrap: pretty`.
- A large heading asks for slightly negative `letter-spacing`; a small uppercase
  label asks for slightly positive.

### Numbers

Tables, prices, counters and any column of numbers: `font-variant-numeric:
tabular-nums` (Tailwind: `tabular-nums`; RN: `fontVariant: ['tabular-nums']`).
Without it, the digits dance when the value changes.

## Minimum size

- **Web**: body at **16px** (`1rem`). Form fields at 16px too: below that, iOS
  Safari zooms in on focus. Captions and labels may go down to 12–14px, never the
  text people read.
- Sizes in `rem`, never a fixed `px` on `html`: it respects the font size the
  person chose in the browser.
- **React Native**: size in dp (the plain `fontSize` number). Body at 16, and
  `allowFontScaling` stays on (it is the default): whoever enlarged the system font
  needs to see the enlargement. Test with the system font at its maximum; where the
  layout breaks, limit it locally with `maxFontSizeMultiplier`, never by turning off
  scaling for the whole screen.

## Space — the 4 and 8 grid

Every space is a multiple of **4px**, and the larger steps, of **8px**:

```
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128
```

- Tailwind already follows the grid (`p-4` = 16px): use the scale's steps, never an
  arbitrary value (`p-[13px]`).
- **Proximity signals kinship**: a label and its field sit closer to each other than
  to the next field. Space inside a group is smaller than space between groups.
- **Vertical rhythm**: between page sections, a large and constant step (64–128 on
  desktop, 48–64 on mobile). Between blocks in a section, a medium step. Everything
  with the same space becomes a list with no hierarchy.

## Radius and shadow

- **Radius**: three tokens (small for fields and buttons, medium for cards, full for
  pills and avatars). An element inside a rounded element has a smaller radius than
  the outer one (the outer radius minus the padding).
- **Shadow**: two or three elevation levels, as tokens, with the colour pulled
  towards the background's hue instead of pure black. In the dark theme, elevation
  comes from the lighter surface ([colors](../colors/GUIDE.md)), not from the shadow.

## Layout

- **Container**: reading content up to ~1200–1280px with automatic side margins;
  running text within the measure limit above. A minimum side margin of 16px on
  mobile.
- **Breakpoints**: Tailwind's (`sm` 640, `md` 768, `lg` 1024, `xl` 1280). Start
  with mobile and add upwards. A new breakpoint only when the content breaks, not for
  a device.
- A full-height section: `min-height: 100dvh`, not `100vh` (the mobile browser bar
  eats `vh`).
- RN: `SafeAreaView` and flexbox ([react-native](../react-native/GUIDE.md)); screen
  width through `useWindowDimensions`, not web breakpoints.

## Touch targets

| Source | Minimum |
|---|---|
| WCAG 2.2, [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), AA | 24×24 CSS px, or spacing that compensates |
| Apple, [HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) | 44×44 pt (the iOS default) |
| Android, [Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps) | 48×48 dp |

**The house rule is 44×44** on everything that is touched (web and iOS) and
**48×48** on Android. WCAG's 24 is the legal floor, not the goal. The target may be
larger than the drawing: a 20px icon with padding up to 44, or `hitSlop` in RN.
Between neighbouring targets, at least 8px.

Token code per stack: [scales.md](scales.md).

## Before delivering

- [ ] Zero loose size, space, radius or shadow in a component: all tokens.
- [ ] Body at 16px; a paragraph with at most ~75 characters per line.
- [ ] Heading and body at least two steps apart on the scale.
- [ ] Table numbers with `tabular-nums`.
- [ ] Every touch target at 44×44 (48×48 on Android).
- [ ] RN: screen checked with the system font at its maximum.

Colour: [colors](../colors/GUIDE.md). Composition of a public page:
[art-direction](../art-direction/GUIDE.md). Layout across widths and horizontal
scrolling: [responsiveness](../responsiveness/GUIDE.md). Checking on screen:
[design-review](../design-review/GUIDE.md).

## Origin

Veritas skill bank, guide `type-and-spacing` (`tipografia-e-espacamento` in the
Portuguese plugin). Created on 2026-11-12. Touch targets checked on that date
against the sources in the table (W3C, Apple, Android Developers). A modular scale,
a 4/8 grid and a 45–75 character measure are consolidated typographic practice; the
steps and prohibitions are the house's choice. Inspiration: see "Inspiração" in the
plugin README.

Corrections go through a PR to the repository, not by editing the local copy.
