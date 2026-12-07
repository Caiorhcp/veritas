# Design review — look at the screen before delivering

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

Interface code that compiles is not done: it is done when someone **looked at the
rendered screen** and it passed the list below. Reading the JSX does not replace
looking at the screenshot. This guide is the loop: capture, look, fix, capture again.

The rules the review checks live in the other guides; only the approval criterion
lives here:

- colour, theme and contrast → [colors](../colors/GUIDE.md)
- type, space, grid and touch targets → [type-and-spacing](../type-and-spacing/GUIDE.md)
- a public page that looks generic → [art-direction](../art-direction/GUIDE.md)
- horizontal scrolling, grid, menu and table on mobile →
  [responsiveness](../responsiveness/GUIDE.md)
- a component at the wrong level, a loose colour or measure in the component →
  [atomic-design](../atomic-design/GUIDE.md)

## 1. Capture

**Required**: four screenshots of the screen, with realistic data (never an empty
development screen, unless the empty state is what is being reviewed):

| Width | Theme |
|---|---|
| 1440 | light |
| 1440 | dark |
| 390 | light |
| 390 | dark |

The whole page, not just the first fold. Use whatever the environment has, in this
order: the agent's own browser tool (resize and capture), Playwright, headless
Chrome or Edge, or, in React Native, a simulator and an emulator. Ready commands:
[screenshots.md](screenshots.md).

With no way to render (no browser, no simulator): say so in the delivery, in so many
words, and hand over the checklist for the person to do. Never declare "checked"
without a screenshot.

**Then open and look at each image.** Generating the file is not reviewing.

## 2. Check

Each item has a way to verify it. Write down the result, not the intention.

**Colour**
- [ ] 60-30-10: across the whole screenshot, the accent is rare and points to the
      main action; background and surface in the same hue.
- [ ] Measured contrast (a number, not an impression) of text, `muted`, link, button,
      field border and focus, in both themes.
- [ ] No information conveyed by colour alone (an error has an icon or text, a link
      in running text is underlined).
- [ ] Dark mode is a palette of its own: no blown-out white, no black shadow on
      black, no image with a cut-out white background.

**Hierarchy and grid**
- [ ] **The blur test**: blur the screenshot (or squint). Can you still see what is a
      heading, where the action is and how the screen divides? If not, contrast of
      scale or weight is missing.
- [ ] Aligned edges: text and blocks start on the same vertical grid line; nothing
      off by 2–3px.
- [ ] Sizes and spaces only from the scale (search the code for `text-[`, `p-[`, a
      loose `px`, a loose hex).

**Keyboard and focus** (web)
- [ ] Tab through the screen: the order follows reading order, every control gets
      focus, the focus ring always shows and has 3:1 against its neighbour.
- [ ] A modal traps focus and returns it on close; Esc closes.

**States**
- [ ] Empty, loading, error and success exist and were captured: each says what
      happened and what to do.
- [ ] Long text: a 60-character name, a seven-digit number, a longer translation.
      Nothing overflows, gets cut without an ellipsis or pushes the layout.
- [ ] A list with one item and with a hundred.

**Mobile (390)**
- [ ] No horizontal page scrolling (`scrollWidth` equal to the window width; the
      script in [screenshots.md](screenshots.md) measures it).
- [ ] Touch targets at 44×44 (48×48 on Android); neighbours with room.
- [ ] Body text at 16px; fields do not zoom on focus.

**Content and motion**
- [ ] Every image with an adequate `alt` (decorative ones with `alt=""`); an icon
      alone on a button with an accessible name.
- [ ] With `prefers-reduced-motion: reduce` nothing moves without need.
- [ ] RN: screen checked with the system font at maximum and with a screen reader
      (VoiceOver or TalkBack) on at least one flow.

A public page: also run the final check from [art-direction](../art-direction/GUIDE.md).

## 3. Fix and repeat

Fix from the most to the least serious, capture again and look again. The review ends
when the whole list passes or when what is left is in the report, with a reason.
Three rounds are usually enough; if the fourth still finds a serious problem, the
defect is structural and it is worth stopping and saying so.

## 4. Report

In the delivery (answer, PR or task report), a list ordered by severity. Each item
with: where, what is wrong, the evidence and the fix.

| Severity | Criterion |
|---|---|
| **Blocks** | prevents use or breaks an accessibility minimum: contrast below the minimum, no focus, a small target, horizontal scrolling, cut text, a missing error state |
| **Fix** | breaks the house rule without preventing use: a value off the scale, the accent spent on decoration, misalignment, an unbalanced dark mode |
| **Suggestion** | taste and finish |

Example:

```
Blocks
1. /checkout, 390 dark: the "Free shipping" text in #6B7785 on #1A2631
   gives 3.37:1 (minimum 4.5). Switch to the muted token (#A0B0BD, 6.91:1).
Fix
2. /checkout, 1440: summary card with p-[18px]; use p-4 or p-6.
Checked with no finding: focus and Tab order, empty/error states, alt.
Screenshots: 1440 and 390, light and dark (attached or in .review/).
```

Also say what was **not** checked and why (e.g. "no Android emulator, 48dp target
not verified").

## Origin

Veritas skill bank, guide `design-review` (`revisao-de-design` in the Portuguese
plugin). Created on 2026-11-12. The capture-and-look-before-delivering loop came from
the most common mistake in agent-built screens: correct code, a screen nobody ever
saw. Inspiration: see "Inspiração" in the plugin README.

Corrections go through a PR to the repository, not by editing the local copy.
