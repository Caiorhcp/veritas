# Design system: tokens to pages

Build bottom-up and never skip a level. A component may only use tokens and components
from levels below it. The starter's `src/app/globals.css`, `components/atoms/` and
`components/molecules/` are the reference implementation.

## Step 1. Color roles (60-30-10)

Name colors by job, never by hue: `bg`, `surface`, `muted`, `border`, `fg`, `fg-muted`,
`primary`, `primary-hover`, `on-primary`, `danger`, `on-danger`, `focus`. Add `success`
and `warning` only when a screen needs them.

- **60%** of any screen is `bg`/`surface`, **30%** is text, borders and muted fills,
  **10%** is `primary`. If a screenshot shows more brand color than that, primary is
  being used for decoration; move it back to the one main action per view.
- Write values in `oklch()`: lightness is perceptual, so a dark theme is mostly a
  lightness flip with the same hue.
- Contrast: body text ≥ 4.5:1 on its background, large text and UI borders ≥ 3:1. Check
  each `on-*` pair in both themes with a contrast checker and write the ratios in a
  comment.

## Step 2. Light and dark

Raw values on `:root`, overridden in `@media (prefers-color-scheme: dark)` under
`:root:not([data-theme="light"])`, and again under `[data-theme="dark"]` for a manual
switch. Then `@theme inline` maps them to Tailwind names (`--color-surface: var(--surface)`)
so components write `bg-surface` and never `dark:`. A theme toggle only sets
`data-theme` on `<html>` and stores the choice in a cookie, so the server renders the
right theme without a flash.

## Step 3. Type, spacing, shape

- **Type scale**: one base (16px) and one ratio (1.25 for apps, 1.333 for marketing).
  Six steps are enough (`sm` to `3xl`). Each size carries its own line height; long text
  1.5–1.6, headings 1.1–1.3. Body measure 60–75 characters (`max-w-prose`).
- **Spacing**: a 4px grid via `--spacing: 0.25rem`. Use 4, 8, 12, 16, 24, 32, 48, 64.
  Space inside a group is smaller than space between groups.
- **Radius and shadow**: three radii, two shadows. More choices produce inconsistency.
- **Fonts**: `next/font` in the root layout, exposed as a CSS variable, at most two
  families.

Done when: `globals.css` is the only place with raw colors, sizes and shadows, and
`grep -rE "#[0-9a-fA-F]{3,6}|\[[0-9]+px\]" src/components src/features` finds nothing.

## Step 4. Atoms

Smallest pieces with no domain knowledge: `Button`, `Input`, `Label`, `Textarea`,
`Select`, `Checkbox`, `Badge`, `Spinner`, `VisuallyHidden`.

Contract for every atom:
- extends the native element's props (`ComponentProps<"button">`) and spreads them;
- one `variant` prop chooses the look, no stacks of boolean flags;
- `focus-visible` outline using `focus`, never `outline-none` alone;
- interactive targets at least 44×44px (`min-h-11`);
- `disabled` and `aria-invalid=true` styled (`aria-[invalid=true]:border-danger`).

## Step 5. Molecules

Two or more atoms with one job: `FormField` (label + input + hint + error, wired with
`htmlFor`, `aria-describedby`, `aria-invalid`), `SubmitButton` (reads `useFormStatus`),
`SearchBox`, `EmptyState`. Molecules take data as props and never fetch.

## Step 6. Organisms

Sections with a recognizable purpose: `SiteHeader`, `DataTable`, `ProjectForm`. Shared,
domain-free ones live in `components/organisms/`; ones that know a domain live in
`features/<x>/components/`. Organisms may be Server Components that receive data, or
client components that call an action.

## Step 7. Templates and pages

Templates are layouts without data (`AppShell` with nav, header and main slot; route-group
`layout.tsx` files often are the template). Pages in `app/` fetch data, choose a template
and pass data down. A page file stays short; if it grows logic, that logic belongs in a
service.

## Accessibility contract (all levels)

- One `<h1>` per page, headings in order, landmarks (`header`, `nav`, `main`).
- Every input has a visible label; errors are text, not only color, and are announced
  (`role="alert"` or `aria-live="polite"` on the error region).
- Everything works with the keyboard; focus is visible and never trapped except in
  dialogs, which return focus on close.
- Respect `prefers-reduced-motion` for any animation beyond a color fade.
- Images: meaningful `alt`, or `alt=""` when decorative.

## Checklist

- [ ] Color roles defined for light and dark; contrast ratios written next to each pair.
- [ ] Primary used for one main action per view (60-30-10 holds on screenshots).
- [ ] Type scale, 4px spacing, 3 radii, 2 shadows; no raw values outside `globals.css`.
- [ ] Each atom meets the contract above; each molecule wires its ARIA attributes.
- [ ] No `dark:` prefixes in components.
- [ ] Keyboard pass through every page; screen-reader pass through the main journey.
- [ ] Screenshots of key pages in light and dark, at 375px and 1280px wide.
