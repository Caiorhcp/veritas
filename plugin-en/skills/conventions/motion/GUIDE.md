# Motion and micro-interactions — animate to explain, not to decorate

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

Every animation answers a question the user has: **"did it work?"**, **"where
did this come from?"**, **"what changed?"** or **"where do I tap?"**. An
animation that answers none of the four goes. This guide brings together 19 UX
and animation principles and 10 interface details (26 items once the overlaps
are merged), grouped by the question they answer.

What lives in another guide and is only pointed to here:

- motion on a public page (section entrances, hero) → [art-direction](../art-direction/GUIDE.md) §5
- 44×44 touch targets → [type-and-spacing](../type-and-spacing/GUIDE.md)
- route transitions in React → the `vercel-react-view-transitions` skill;
  lists, gestures and animation in React Native → `vercel-react-native-skills`

## House rules (apply to everything below)

- **Required**: respect `prefers-reduced-motion`. When it is on, movement,
  scaling and springs become an opacity change or nothing. In React Native,
  `AccessibilityInfo.isReduceMotionEnabled()` or Reanimated's
  `useReducedMotion()`.
- Animate only `transform` and `opacity` (and `filter`/`clip-path` sparingly).
  Animating `top`, `left`, `width`, `height` or `margin` recalculates layout on
  every frame and stutters.
- **Duration**: 100–200 ms for touch feedback (hover, press), 200–300 ms for
  opening and closing, up to 500 ms only for a big change of scene. Exits are
  faster than entrances.
- **Easing**: entrances `ease-out` (arrive fast, settle slowly), exits
  `ease-in`. `linear` only for progress and continuous rotation.
- The screen works and looks finished **without** animation. A new library
  (Motion, GSAP, Reanimated) is a dependency: go through
  `veritas-en:principles`. CSS (`transition`, `@keyframes`, `@starting-style`,
  View Transitions) covers most of it.

## 1. "Did it work?" — feedback and time

1. **Doherty threshold (400 ms).** Every action shows visible feedback in under
   400 ms: the button sinks, the item changes state, the spinner appears. If
   the server takes longer, show the result first (optimistic update) and undo
   it if it fails.
2. **Skeleton screen.** Loading a list, card or page shows the shape of the
   content in grey in its place, not a spinner in the middle of an empty
   screen. The skeleton is the same size as the real content so nothing jumps
   when it arrives. Under ~300 ms, show nothing: a flashing skeleton is worse.
3. **Labor illusion.** A long wait (building a report, fetching prices,
   assembling a quote) is easier to accept when the screen shows what is being
   done: "Reading 3 files… Calculating taxes… Done". The steps shown are the
   **real** ones; a made-up step to look busy is a lie in the interface.
4. **Pulse and confirm.** A completed action gets a short pulse (scale 1 → 1.05
   → 1, ~200 ms) and the icon switches to the confirmed one (✓). One pulse, not a
   loop.
5. **Card that expands on confirm.** When something is accepted or completed,
   the card itself grows and shows the result (summary, next step) instead of
   opening an alert on top. The user keeps looking at the same place.
6. **Rolling numbers.** A value that changes (balance, counter, cart total)
   rolls from old to new instead of switching abruptly, so the eye notices the
   change. Use `font-variant-numeric: tabular-nums` so digits don't dance, and
   animate only when the number changes because of the user, not on every load.

## 2. "Where did this come from?" — continuity

7. **Sense of origin.** What opens grows out of what opened it: the menu out of
   the button, the popover out of the icon, the modal out of the clicked card.
   In CSS, `transform-origin` pointing at the trigger. Nothing appears "out of
   nowhere" in the centre when the trigger is in a corner.
8. **Shared element.** When a thumbnail becomes the detail page, the same image
   travels from one position to the other. On the web, the View Transitions API
   with the same `view-transition-name` in both states; in Next.js and React, see
   `vercel-react-view-transitions`.
9. **Morphing.** An element becomes the next state instead of disappearing and
   making room for another: the "Send" button becomes the spinner, which
   becomes the ✓; the menu icon becomes the X. The shape changes, the place
   doesn't.
10. **Mask reveal.** An image or block that comes in appears through an opening
    mask (animated `clip-path: inset()`), not sliding over the text. An image is
    revealed only after it has loaded.
11. **Dim the background.** When a modal or drawer opens, the background darkens
    (a black layer at 40–60% opacity) to say "everything else is paused".
    Clicking the backdrop and `Esc` close it. Use `<dialog>` with `::backdrop`
    before building your own.
12. **Staggered entrance.** List items come in one after another 30–60 ms apart,
    at most about 8 animated items; the rest appear together. A long stagger
    becomes a wait.
13. **Blurred icon swap.** Swapping an icon in place (copy → copied, play →
    pause) goes through a quick blur (`filter: blur(4px)` + opacity + scale,
    ~150 ms) instead of switching abruptly or spinning.
14. **Change blindness.** The eye misses an instant change outside the point of
    attention. Every change the user needs to notice (item added, error on a
    field above, total updated) gets a transition or a brief highlight. The
    reverse also holds: what doesn't matter changes without calling attention.

## 3. "Does this feel real?" — physics and gesture

15. **Anticipation.** Before a big movement, a small move the other way (the
    card dips 2px before rising to leave). It signals what is about to happen.
    Use it for gestures and celebrations, not every click.
16. **Squash and stretch.** Something that hits or is pressed flattens a little
    and comes back (scale 1 → 0.95 on press). It gives weight. Volume stays
    roughly constant: if it flattens in height, it widens.
17. **Exaggeration.** In a moment of celebration (goal reached, purchase done),
    motion can be bigger than physics. On a work screen, never.
18. **Elastic effect.** A spring that slightly overshoots its end point when a
    drawer opens, a dragged item is dropped or a list is pulled past its limit.
    Short, damped spring; bouncing three times is a toy. In CSS, `linear()` with
    spring points or `cubic-bezier(.34,1.56,.64,1)`.
19. **Flick.** A fast gesture (swipe to dismiss, throw the drawer) uses the
    finger's **velocity**, not just distance: a short fast flick closes; a slow
    short drag snaps back.
20. **Scroll snapping.** Carousels and galleries stop on a whole item, not
    between two: `scroll-snap-type: x mandatory` on the container and
    `scroll-snap-align: start` on the items. Don't use it on the whole page.
21. **Interruptible motion.** The user can change their mind midway: close the
    menu that is still opening, drag back. Use `transition` (which starts from
    the current state) rather than `@keyframes` (which restarts from zero) for
    states that go back and forth. Never block clicks while animating.

## 4. "Where do I tap?" — decision and attention

22. **Fitts's law.** Bigger and closer is faster to hit. The main action is
    large and near where the finger or mouse already is (on a phone, the lower
    half of the screen). Destructive actions away from the main one.
23. **Hick's law.** Each extra option increases decision time. Show the 3–5
    options that cover most cases and hide the rest under "More"; split long
    choices into steps (see [forms-and-login](../forms-and-login/GUIDE.md)).
24. **Von Restorff effect.** What is different is remembered. **One** highlight
    per screen (the main button, the recommended plan); two highlights cancel
    each other. Pairs with the 10% in [colors](../colors/GUIDE.md).
25. **Frequent use.** The more times a day someone does an action, the less it
    should animate: keyboard shortcuts, tab switches and context menus open
    instantly. Animation that delights the first time annoys the hundredth.
26. **Peak-end rule.** People remember an experience by its worst (or best)
    moment and its end. Polish the end of the flow (a clear success screen, the
    next step) and the moment of highest tension (payment, sending). Don't spend
    animation in the middle.

## Forbidden

- Endless looping animation on a work screen (loading indicators only).
- Blocking the interface while an animation runs.
- A skeleton, spinner or "labor illusion" hiding time that could be cut: make it
  fast first, then disguise what is left.
- Ignoring `prefers-reduced-motion` or having no final state without
  animation.
- Animating a layout property (`width`, `height`, `top`, `margin`).

## Check

- [ ] Every action gives feedback in under 400 ms.
- [ ] Each animation answers one of the four questions.
- [ ] What opens comes out of what opened it; what moves travels, it doesn't
      teleport.
- [ ] States that go back and forth use `transition` and can be interrupted.
- [ ] Frequent actions open without animation.
- [ ] With `prefers-reduced-motion: reduce`, nothing moves without need.

## Origin

Veritas skill bank, guide `motion` (`movimento` in the Portuguese plugin).
Created on 2026-12-12 from two Instagram posts sent by the maintainer ("19 UX and
animation principles" and "10 design details"):
[DgydnIIstcp](https://www.instagram.com/p/DgydnIIstcp/),
[Dg1Ewm8M9PQ](https://www.instagram.com/p/Dg1Ewm8M9PQ/),
[Dg06bz9Mhxk](https://www.instagram.com/p/Dg06bz9Mhxk/),
[Dg1CcgPszkw](https://www.instagram.com/p/Dg1CcgPszkw/). The videos were not
watched by the AI: the topic list came from the maintainer's summary, and the
text and rules are the house's. Checked on that date: the 400 ms Doherty
threshold (Laws of UX, Jon Yablonski). Anticipation, squash and stretch and
exaggeration come from Disney's 12 principles of animation (Thomas and
Johnston).

Corrections go through a PR to the repository, not by editing the local copy.
