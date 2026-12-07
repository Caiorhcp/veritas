# Outside skills — when they come in and who decides

Third-party skills the house uses together with Veritas. **They do not live here**:
the Veritas marketplace installs Vercel's skills and Taste straight from each
author's repository (see `docs/FERRAMENTAS.md`, in Portuguese). This file only tells
the agent when to load each one and what to do when it contradicts the house.

If the skill is not installed, go on without it. Do not ask for it to be installed
in the middle of the task.

## Who wins

The outside skill decides **visuals and tactics**: typography, spacing, colour,
composition, render patterns, memoization, how to avoid re-renders.

Veritas decides **structure**: stack, libraries, folders, the component's level,
forbidden imports, protected files, LGPD. In a conflict, Veritas wins, without
asking.

In visuals, the house has its own floor: tokens instead of raw values, 60-30-10,
measured contrast, scale, touch targets and review on the rendered screen
(`colors`, `type-and-spacing`, `art-direction`, `design-review`). An outside
skill's aesthetic comes on top of that floor, never below it.

Cases that already come up:

- The outside skill suggests a new library (GSAP, Framer Motion, FlashList,
  Reanimated, a paid font): it is a new dependency. It goes through
  `veritas-en:principles` before installing, and in keep mode it does not come in.
- The outside skill asks for another way to style (CSS-in-JS, styled-components):
  forbidden by the stack guide. Same visuals, in Tailwind.
- The outside skill builds its own folders (`sections/`, `ui/`): the components go
  to the right `atomic-design` level.

## They come in by themselves

| Task | Skill |
|---|---|
| React component, data fetching, bundle, performance (Next, Vite) | `vercel-react-best-practices` |
| A component with too many boolean props, a reusable component API | `vercel-composition-patterns` |
| Animation between routes or between screen states, in React | `vercel-react-view-transitions` |
| List, animation, performance or native module in React Native | `vercel-react-native-skills` |
| A public page: landing, company site, portfolio, hero, product page | `design-taste-frontend` |
| An existing site that looks generic, "AI-made", or was asked to look premium | `design-taste-frontend` (redesign is now part of it) |
| Reviewing UI, accessibility or UX | `web-design-guidelines` |

`design-taste-frontend` is not for dashboards or app screens: the skill itself says
so. An internal screen follows only the stack guide.

## Only when the person asks by name

| Skill | Why it does not come in by itself |
|---|---|
| `deploy-to-vercel`, `vercel-cli-with-tokens` | They publish code outside the machine. A deploy is the person's decision, never a side effect |
| `vercel-optimize` | It reads the client's Vercel account metrics and costs |
| `minimalist-ui`, `industrial-brutalist-ui`, `high-end-visual-design`, `gpt-taste`, `stitch-design-taste` | Each is a closed aesthetic, and they contradict each other. They do not come with Veritas: the author moved them to `Leonxlnx/taste-skill-classics`. They come in only if the person installed one and named the style, and then they replace `design-taste-frontend` |
| `imagegen-frontend-web`, `imagegen-frontend-mobile`, `image-to-code`, `brandkit` | They generate images, not code, and depend on an image-generation tool. They do not come with Veritas (`Leonxlnx/imagegen-skills`). A step the person chooses |

## Never

- `design-taste-frontend-v1` and `design-taste-frontend-v2-experimental`: old
  versions, kept by the author only for compatibility. The current one is
  `design-taste-frontend`.
- `full-output-enforcement`: the author removed it, and it contradicts Ponytail (the
  smallest change that solves it).

## Origin

Veritas skill bank. Created on 2026-10-14 when adopting `vercel-labs/agent-skills`
and `Leonxlnx/taste-skill`; revised in 4.0, when the Veritas marketplace started
installing them alongside. Corrections go through a PR.
