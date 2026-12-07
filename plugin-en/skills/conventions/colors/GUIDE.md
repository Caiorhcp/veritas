# Colors — 60-30-10 and measured contrast

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

Colour is a **budget**: each area of the screen spends a slice, and whoever spends
more than its slice wipes out the hierarchy. The house splits it like this:

| Slice | Role | Where it shows up |
|---|---|---|
| **60%** | dominant | the page background, large empty areas |
| **30%** | secondary | surfaces: card, alternating section, navigation bar, side panel, field |
| **10%** | accent | the main action, links, the focus ring, the number that matters |

The count is visible area, by eye, on a screenshot of the whole screen. No need to
measure pixels: the accent just has to be rare enough to point at the action.

## Deriving the palette

1. **One hue family for the 60 and the 30.** Background and surface are the same
   hue at different lightness. Two families in the 60/30 split the screen into two
   brands.
2. **Neutrals pulled towards the brand.** Grey and near-black carry a bit of the
   brand's hue (low saturation, 5–15%). Pure `#000`, `#fff` and a framework's
   neutral grey stay out: they leave the screen without identity and fight with
   photos.
3. **An accent that contrasts with the 60/30.** An opposite or far-away hue on the
   colour wheel, more saturated than the neutrals. **One** accent. A second accent is
   a brand decision, recorded in the project's `CLAUDE.md`, not a screen-level
   improvisation.
4. **Measure before using it** ("Contrast" section). A pretty colour that fails
   becomes another colour, not an exception.

A palette the client already has (a brand manual) goes into the roles above: the
work is mapping, not reinventing.

## Semantic tokens — defined once

A component asks for a **role**, never a value. The minimum list:

| Token | Role |
|---|---|
| `bg` | page background (60) |
| `surface` | card, section, nav, field (30) |
| `text` | main text |
| `muted` | secondary text, caption, placeholder |
| `border` | field border and a divider that identifies a control |
| `accent` | main action, link, focus (10) |
| `accent-contrast` | text and icons **on** the `accent` |
| `success`, `warning`, `danger` | state |

They live in one place only, at the base of the front end: the layer below the
atoms ([atomic-design](../atomic-design/GUIDE.md)).

| Stack | Where |
|---|---|
| Vite, Next.js (Tailwind v4) | `@theme` in the global CSS; the classes come from the names (`bg-surface`, `text-muted`) |
| CSS without Tailwind | custom properties on `:root` |
| React Native / Expo | a `theme` object in `src/theme/`, read through a hook; NativeWind uses the same names in `tailwind.config` |
| Django templates | custom properties in `base.html` (or the CSS it loads); Tailwind, if the project uses it, through `@theme` |

Ready code for each stack and the measured example palette: [tokens.md](tokens.md).

**Forbidden:** a hex, `rgb()`, `hsl()` or a raw framework colour class
(`bg-blue-600`, `text-gray-500`) inside a component. A new colour comes in first as
a token, with a role and measured contrast; then the component uses the token.

## Light and dark

The dark theme is **another palette**, not the light one inverted.

- The 60 becomes a near-black pulled towards the brand's hue; the 30 gets
  **lighter** than the 60 (in the dark, elevation is light, not shadow).
- Saturation goes down: the accent that works on light vibrates too much on dark.
  Use a lighter, less saturated version of the same hue.
- Rebalance the 60-30-10: a large, light surface in the dark weighs more than it did
  in the light. Check the screenshot, not the spreadsheet.
- Shadows barely show in the dark: separation comes from the difference between
  `bg` and `surface`, and from the `border`.
- Both themes use the **same token names**. The value changes, the component does
  not. Web: `prefers-color-scheme` plus an attribute (`data-theme`) for the manual
  choice. RN: `useColorScheme()` picks the object.
- Measure the contrast of both themes, pair by pair. Passing in light says nothing
  about dark.

## State colours

`success`, `warning` and `danger` stay **outside** the 10% budget, but appear only
where there is state: an error message, a status badge, validation. A whole red
screen, or state used as decoration, is noise that teaches the user to ignore the
real alert.

Each state has a variant for light and for dark, measured as text (state is almost
always text or an icon with text).

## Contrast (WCAG 2.2, level AA)

| What | Minimum | Source |
|---|---|---|
| Normal text | **4.5:1** | [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Large text: ≥ 24px, or ≥ 18.5px bold | **3:1** | same (18pt / 14pt bold) |
| Field border, an icon that is a control, component state, **focus indicator** | **3:1** against what is next to it | [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |

- The threshold does not round: 4.49:1 fails at 4.5.
- It applies to placeholders, hover text and text on photos (measure against the
  photo's lightest area, or put a solid veil behind it).
- A disabled control has no minimum, but it must look disabled by some signal
  besides colour (cursor, opacity with a label, the `disabled` attribute).
- A brand colour is not an exception: only a logo is.

**Never colour alone.** An error has an icon or text besides the red; a link in the
middle of text is underlined; a chart has labels or patterns besides the coloured
legend ([1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)).

### How to measure

Ratio = `(L1 + 0.05) / (L2 + 0.05)`, with L1 the relative luminance of the lighter
colour and L2 that of the darker one. Luminance comes from linearized sRGB:
`L = 0.2126 R + 0.7152 G + 0.0722 B`, each channel `c/255` passed through
`c ≤ 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4`.

Do not estimate by eye. Run the script next to this file (Node, no dependencies):

```bash
node contrast.mjs "#16212B" "#F4F6F8" "#FFFFFF" "#A63D0E"
# #16212B on #F4F6F8: 15.07:1 | text passes | large text and UI passes
```

Any tool using the same formula works (browser DevTools, Accessibility Inspector,
Accessibility Scanner). What counts is the number written in the delivery, pair by
pair, in both themes.

## Before delivering

- [ ] Every component colour comes from a token; zero hex in the component.
- [ ] Screenshot of the screen: a rare accent, surface and background in the same hue.
- [ ] Pairs `text`, `muted` and `accent` on `bg` and `surface`, and
      `accent-contrast` on `accent`, measured in both themes.
- [ ] Field `border` and focus ring ≥ 3:1 against their neighbour.
- [ ] No information conveyed by colour alone.

Type, space and radius: [type-and-spacing](../type-and-spacing/GUIDE.md). Using colour
on a public page (gradient, glow, photo): [art-direction](../art-direction/GUIDE.md).
Checking on the rendered screen: [design-review](../design-review/GUIDE.md).

## Origin

Veritas skill bank, guide `colors` (`cores` in the Portuguese plugin). Created on
2026-11-12. The contrast minimums and the formula come from the WCAG 2.2
Understanding pages (W3C), checked on that date. The 60-30-10 split is a classic
interior-design rule applied to screens; the token names and prohibitions are the
house's choice. Inspiration: see "Inspiração" in the plugin README.

Corrections go through a PR to the repository, not by editing the local copy.
