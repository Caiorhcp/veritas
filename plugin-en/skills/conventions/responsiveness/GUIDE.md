# Responsiveness — content flows into whatever width there is

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

The word that governs this guide is **flow**: text, grid and images adjust to the
available width, and nothing on screen demands a width the device does not have.
The page scrolls on one axis only, the vertical. The floor is WCAG 2.2's,
[1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) (AA):
**320 CSS px wide with no scrolling on both axes** (equivalent to 1280px at 400%
zoom). Only maps, diagrams, video, games and data tables may need two dimensions,
and even then inside their own block.

What lives in another guide, and is only pointed to here:

- type scale, heading `clamp()`, space, the house breakpoints, container width and
  the **44×44 touch target** → [type-and-spacing](../type-and-spacing/GUIDE.md)
- where the component lives and what it receives by prop →
  [atomic-design](../atomic-design/GUIDE.md)
- capturing, looking at and approving the screen →
  [design-review](../design-review/GUIDE.md)

Complete examples (menu, grid, table, Django partial, React Native, measuring
script): [examples.md](examples.md).

## Web: the base

- **Meta viewport** on every page: `width=device-width, initial-scale=1`. Next.js
  already injects it; in Vite it goes in `index.html`; in Django, in `base.html`.
  Never `user-scalable=no` or `maximum-scale=1`: locking zoom takes reading away from
  people with low vision (iOS 10+ ignores it, the others obey).
- **Mobile first.** The CSS without a media query is the mobile one; each
  `@media (min-width: …)` adds upwards. In Tailwind, the unprefixed class is the
  mobile one and `md:` applies from 768 up. Writing the desktop and "fixing" it with
  `max-width` leaves mobile as a patch.
- **A breakpoint is where the content breaks**, not where a device exists. Narrow
  the window slowly; where the line gets too short or the block gets cramped, that is
  where the step goes. Use the house scale's before inventing another.

## Fluid layout

- **A grid that arranges itself**:
  `grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`.
  The `min(100%, …)` keeps the minimum column from overflowing a 320 screen.
- **Flex with `flex-wrap`** for rows of buttons, filters and tags.
- **A grid or flex item starts with `min-width: auto`**: it grows until its widest
  content fits (a `<pre>`, a URL, a cell with `nowrap`) and pushes the page. It is the
  most common cause of horizontal scrolling. The mobile column needs to be
  `minmax(0, 1fr)` (`grid-cols-1` in Tailwind, never a grid with no declared columns)
  and the item holding long text gets `min-width: 0` (`min-w-0`).
- **Fluid size** with `clamp()` in `rem`, using the formula from
  [type-and-spacing](../type-and-spacing/GUIDE.md). Block width with `max-width`,
  never a fixed `width` in px.

### Container queries

When the same component appears in places of different widths (a card in the
three-column grid and in the sidebar), it responds to **its own space**, not to the
window: the parent declares `container-type: inline-size` and the component uses
`@container (min-width: 28rem) { … }` (Tailwind v4: `@container` on the parent and
`@md:` on the child). Media queries remain the tool for the page layout.

## Height, edges and keyboard

- **Full screen height**: `100dvh` follows the browser bar that appears and
  disappears; `100svh` is the smallest height (stable, never hides content);
  `100lvh` is the largest. `100vh` on mobile equals the largest and cuts off the
  footer. For a hero and a login screen, `min-height: 100svh`; for a panel that must
  fit exactly, `100dvh`.
- **Safe area** (notch, rounded corners, gesture bar): with `viewport-fit=cover` in
  the meta viewport, content goes to the edge and the spacing comes from
  `env(safe-area-inset-top|right|bottom|left)`, for example
  `padding-bottom: calc(1rem + env(safe-area-inset-bottom))` on a fixed bottom bar.
  Without `viewport-fit=cover`, the browser already insets the page and the values
  are 0.
- **Virtual keyboard**: by default it shrinks only the visual viewport. If a fixed
  footer needs to rise with the keyboard, `interactive-widget=resizes-content` in the
  meta viewport.

## Horizontal scrolling: the culprits

| Culprit | Fix |
|---|---|
| A grid/flex item with `min-width: auto` (above) | a `minmax(0, 1fr)` column, `min-w-0` on the item |
| A long word or URL, a hash, an email | `overflow-wrap: anywhere` on text that may carry it (Tailwind v4: `wrap-anywhere`); `break-all` only on hashes and code |
| A code block, a terminal line | `overflow-x: auto` **on the block**, or `white-space: pre-wrap` when breaking does not change the meaning |
| A table | inside a container with `overflow-x: auto`; or, below `sm`, each row becomes a card |
| A fixed `width` in px, a large `min-width` | `max-width: 100%` and a fluid width |
| `width: 100vw` | `100vw` counts the scrollbar: use `100%` |
| `white-space: nowrap` on text of variable size | only above the breakpoint where it fits (`sm:whitespace-nowrap`) |
| A positioned decoration or a negative margin leaking | `overflow: clip` on the decoration's parent (not on `body`, which masks the defect) |

Never solve it with `overflow-x: hidden` on `html` or `body`: it hides the cut-off
content, breaks `position: sticky` and the defect is still there.

## Images

- `max-width: 100%; height: auto` on every content image.
- **`width` and `height` on the `<img>`** (or `aspect-ratio` in CSS): the browser
  reserves the space and the page does not jump when the image arrives.
- An image that changes width with the screen: `srcset` with widths (`480w`,
  `960w`…) and `sizes` saying how much it takes (`(min-width: 768px) 50vw, 100vw`).
  In Next.js, `next/image` generates the `srcset`; with `fill` or a CSS width,
  `sizes` is required, otherwise mobile downloads the desktop image.

## Navigation on mobile

If the top links do not fit in 320 on a single line, they go into a **button menu**,
never into a sideways-scrolling row that hides items:

- A `<button>` with an accessible name, `aria-expanded` and `aria-controls`; a 44×44
  target.
- On opening, focus goes to the first link; **Esc** closes and returns focus to the
  button; tapping outside closes; changing route closes.
- A menu that covers the whole screen is a modal: it traps focus (`<dialog>` with
  `showModal()` already does that). A list that just drops below the header does not
  need to.

## Forms on mobile

- `type` and `inputmode` pick the keyboard: `type="email"`, `"tel"`, `"url"`; for
  CPF, postcode and numeric codes, `inputmode="numeric"` with `type="text"`
  (`type="number"` accepts `e`, drops leading zeros and changes with the mouse wheel).
- `autocomplete` with the right token (`email`, `tel`, `postal-code`,
  `one-time-code`, `current-password`): the phone fills it in by itself.
- Label above the field, field at full width, one field per line.
- Field font at 16px ([type-and-spacing](../type-and-spacing/GUIDE.md)). *Not verified
  in Apple's official documentation:* below 16px iOS Safari zooms in on focus; it is
  observed and widely reported behaviour.

## Touch, hover and orientation

- Nothing essential on hover only: menus, hints and actions also appear on touch and
  focus. Hover effects go inside `@media (hover: hover)`; a larger target for touch
  only, in `@media (pointer: coarse)` (Tailwind: `pointer-coarse:`).
- Landscape on a phone leaves ~360px of height: a tall fixed header and a
  fixed-height modal swallow the content. Test it rotated; prefer width and height
  media queries over `orientation`. Do not lock orientation on the web.

## Per stack

- **Next.js**: viewport through `export const viewport` in `layout.tsx` (that is where
  `viewportFit: "cover"` goes); images through `next/image` with `sizes`.
- **Vite**: meta viewport in `index.html`; the rest is the same CSS/Tailwind.
- **Django**: meta viewport in `base.html`; the CSS rules are the same. Repeated
  pieces (mobile menu, scrolling table) become an `{% include %}` partial
  ([django-templates](../django-templates/GUIDE.md)).
- **React Native / Expo**: there are no media queries. Width through
  `useWindowDimensions()` (it updates on rotation and resize; `Dimensions.get` does
  not); safe area through `react-native-safe-area-context` (`SafeAreaProvider` +
  `useSafeAreaInsets` or the package's `SafeAreaView`; core's `SafeAreaView` is
  deprecated). Size through flex (`flex: 1`, `flexWrap`), never a fixed width in dp
  for a content block. System font at maximum:
  [type-and-spacing](../type-and-spacing/GUIDE.md). **Tablet**: from ~600dp wide,
  list and detail side by side or a two-column grid; on iPad, the app needs to accept
  both orientations and split windows.

## How to test

1. Widths: **320, 360, 390, 430, 768, 1024, 1440**, plus the phone rotated. Phone in
   DevTools with touch emulation.
2. At each width, measure horizontal scrolling (the full script, which lists the
   culprit element, is in [examples.md](examples.md)):

   ```js
   document.documentElement.scrollWidth > REQUESTED_WIDTH
   ```

   Compare with the width you requested, not with `innerWidth`: with mobile
   emulation, `innerWidth` grows together with the page that overflowed and the test
   passes falsely.
3. Real long text: a longer translation, a 60-character name, a full URL.
4. Then, [design-review](../design-review/GUIDE.md): screenshots, look, fix.

## Before delivering

- [ ] Zero page horizontal scrolling at 320, 360, 390, 430, 768 and 1440.
- [ ] Every grid with a declared column on mobile; code blocks and tables scroll
      inside themselves.
- [ ] The mobile menu opens by button, with `aria-expanded`, Esc and focus.
- [ ] Images with `width`/`height` or `aspect-ratio`, and `sizes` when fluid.
- [ ] Fields with the right `type`/`inputmode` and `autocomplete`.
- [ ] Nothing essential on hover only; a fixed bar respects the safe area.
- [ ] RN: checked on a small device, a large one, rotated and with the font at maximum.

## Origin

Veritas skill bank, guide `responsiveness` (`responsividade` in the Portuguese
plugin). Created on 2026-11-12, from the audit of the Veritas site itself, which
scrolled horizontally at 320px because of a grid with no declared column, a table
with `nowrap` and a sideways menu row. Checked on that date: WCAG 2.2 1.4.10 (W3C),
viewport units, `env()`, meta viewport, `@container` and `hover` (MDN), CSS Values 4
(the viewport ignores the scrollbar), `next/image` `sizes` (Next.js docs) and the
deprecated `SafeAreaView` (React Native docs). Not verified in an official source:
iOS Safari zooming on a field below 16px.

Corrections go through a PR to the repository, not by editing the local copy.
