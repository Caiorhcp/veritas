# Liquid glass — glass on the navigation layer, never on the content

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

Liquid glass is the visual language Apple launched in 2025 (iOS 26 and its
siblings): translucent controls that blur and refract what passes beneath them,
with a light rim, merging when they get close to each other. Used with care, it
sets a product apart: the interface feels light and the content gets the whole
screen. Used everywhere, it becomes unreadable text on top of a photo.

What lives in another guide and is only pointed to here:

- measured contrast and surface tokens → [colors](../colors/GUIDE.md)
- morphing and springiness of glass that changes shape → [motion](../motion/GUIDE.md)
- the background art the glass lets through → [art-direction](../art-direction/GUIDE.md)

## 1. Where to use it

- **On the layer that floats over the content**: tab bar, toolbar, sticky
  header, floating button, menu, sheet and popover.
- **Never on content**: list cards, tables, form fields, blocks of text. Content
  is opaque.
- **One layer of glass at a time.** Glass on glass loses legibility.
- Glass only makes sense with something interesting passing underneath (a
  photo, a map, a scrolling list). Over a flat background it is just a grey box:
  use a solid surface.
- Don't copy Apple's interface piece by piece (icons, bars, system layout): use
  the material, not another product's face.

## 2. Web

CSS gets close with translucency + blur + a light rim:

```css
.glass {
  --glass-alpha: 0.55;
  background: rgb(255 255 255 / var(--glass-alpha));
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgb(255 255 255 / 0.5);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.6), /* top rim highlight */
    0 8px 24px rgb(0 0 0 / 0.12);
  border-radius: 999px; /* pill bars and buttons; sheets use the token radius */
}

@media (prefers-color-scheme: dark) {
  .glass { background: rgb(30 30 30 / var(--glass-alpha)); border-color: rgb(255 255 255 / 0.12); }
}

/* no backdrop-filter: a solid surface */
@supports not (backdrop-filter: blur(1px)) {
  .glass { --glass-alpha: 0.94; }
}

/* the user asked the system for less transparency */
@media (prefers-reduced-transparency: reduce) {
  .glass { --glass-alpha: 0.94; backdrop-filter: none; -webkit-backdrop-filter: none; }
}
```

- Colours as tokens (`--surface-glass`), not loose in the component
  ([atomic-design](../atomic-design/GUIDE.md)).
- **Refraction** (glass bending the background) with an SVG displacement filter
  inside `backdrop-filter` works today only in Chromium browsers. It is a
  progressive extra: the blur version above is the baseline, and the page must
  not depend on refraction.
- `prefers-reduced-transparency` doesn't work in Safari or Firefox yet. So the
  glass is **legible from the start**: alpha and blur high enough for text to
  pass contrast over the worst possible background.
- **Performance**: `backdrop-filter` is expensive, more so on phones. Few glass
  elements on screen (a bar, a floating button), never on every item of a long
  list. Check scrolling on a real phone.

## 3. React Native and Expo

- iOS 26+: `GlassView` and `GlassContainer` from `expo-glass-effect` (or
  `@callstack/liquid-glass` outside Expo). `GlassContainer` makes nearby glass
  shapes merge.
- Before using it, check `isLiquidGlassAvailable()`; on older iOS and on
  Android `GlassView` becomes a plain `View`, so give it a solid background or
  `expo-blur` as the alternative.
- Respect `AccessibilityInfo.isReduceTransparencyEnabled()`: when it is on, a
  solid surface.
- A new package is a dependency: go through `veritas-en:principles`.

## Forbidden

- Reading text (paragraphs, tables, prices) straight on glass without measured
  contrast.
- Glass on content, on glass, or on every list item.
- SVG refraction as the only path, without the blur version.
- Ignoring the system's request for less transparency where the platform
  exposes it.

## Check

- [ ] Glass only on the navigation layer, one layer at a time.
- [ ] Text contrast on the glass measured over the lightest and the darkest
      background that can pass beneath it.
- [ ] Without `backdrop-filter` or with reduced transparency: a nearly opaque
      surface.
- [ ] Smooth scrolling on a real phone with the glass on screen.
- [ ] RN: `isLiquidGlassAvailable()` checked and a solid fallback on Android.

## Origin

Veritas skill bank, guide `liquid-glass` (same name in the Portuguese plugin).
Created on 2026-12-12 at the maintainer's request, as a design differentiator.
Checked on that date: the `expo-glass-effect` docs (GlassView only on iOS 26+,
falls back to View, checks with `isLiquidGlassAvailable` and
`isReduceTransparencyEnabled`), the `@callstack/liquid-glass` README, MDN and
Chrome for Developers on `prefers-reduced-transparency` (Chromium yes; Safari
and Firefox no). Not checked against an official source: support for `url()`
inside `backdrop-filter` outside Chromium.

Corrections go through a PR to the repository, not by editing the local copy.
