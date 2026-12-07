# Design system

Build it in this order and stop when the product has what it needs. Every level only uses
the level below it.

## 1. Tokens (`apps/web/src/index.css`)

**Color roles, not color names.** Components say `bg-surface`, `text-muted`, `bg-accent`;
never `bg-blue-600` or a hex value.

| Budget | Roles | Use |
| ------ | ----- | --- |
| 60% | `bg`, `surface`, `border` | page, cards, dividers |
| 30% | `fg`, `muted` | text, icons, secondary text |
| 10% | `accent`, `on-accent` | the one primary action per view, links, focus ring |
| status | `danger` (+ `success`, `warning` when needed) | errors, destructive actions |

The 10% is a budget: if a screen has three accent buttons, two of them are secondary.

**Light and dark from one declaration.** Each color token is
`light-dark(<light>, <dark>)` inside `@theme`. `:root { color-scheme: light dark }` follows
the system; `data-theme="light|dark"` on `<html>` forces one (the Zustand theme store sets it).
Tailwind's build (Lightning CSS) lowers `light-dark()` into variables driven by those
`color-scheme` rules, so older browsers get the same result. Define colors in OKLCH; check
contrast: text 4.5:1, large text and UI borders 3:1, in both themes.

**Type.** One family (`--font-sans`), Tailwind's default scale. Use `text-sm` for UI chrome,
`text-base` for body and inputs (16px stops iOS zoom), `text-2xl` for page titles. At most
three sizes and two weights per screen.

**Spacing.** Tailwind's 4px grid (`--spacing: 0.25rem`). Use steps 1, 2, 3, 4, 6, 8, 12, 16.
No arbitrary values (`p-[13px]`).

**Radius and elevation.** `--radius-control` (inputs, buttons), `--radius-card` (cards,
dialogs). One shadow for overlays only; surfaces separate with `border`.

## 2. Atoms (`components/atoms/`)

Button, Input, Label, then as needed Textarea, Select, Checkbox, Badge, Spinner, Icon.

Contract for every interactive atom:
- native element (`<button>`, `<input>`), all native props passed through
  (`ComponentProps<"button">`), `ref` works (React 19 passes it as a prop);
- `min-h-11` (44px) target; visible `focus-visible` outline in `accent`;
- `disabled` looks disabled and is not clickable; invalid state from `aria-invalid`;
- variants as a small map (`primary | secondary | ghost | danger`), not boolean props.

## 3. Molecules (`components/molecules/`)

FormField (Label + Input + error with `aria-describedby`), ThemeToggle, SearchBox,
EmptyState. Still domain-free: no API calls, no feature imports.

## 4. Organisms (`features/<x>/`)

ProjectForm, ProjectList, AuthForm. They own data hooks and domain words. A list organism
renders four states: loading, error (`role="alert"`), empty (with the next action), data.

## 5. Templates (`components/templates/`)

AppShell: skip link, header with an `actions` slot, `<main id="main">` with a max width and
an `<Outlet />`. Templates take slots (`actions`, `aside`), never feature components by
import.

## 6. Pages (`pages/`)

Compose a template and organisms; one `h1`; no logic beyond reading route params.

## Accessibility contract

- Every input has a `<label>`; errors are linked with `aria-describedby`; the first error
  gets focus on submit (React Hook Form does this with `shouldFocusError`, on by default).
- Async errors announced with `role="alert"`; loading text instead of a bare spinner.
- Icon-only buttons have `aria-label`; destructive buttons name the target
  (`aria-label="Delete Website"`).
- Keyboard: everything reachable with Tab, visible focus, Escape closes overlays, focus returns
  to the trigger.
- Respect `prefers-reduced-motion` for any animation beyond color transitions.

## Checklist

- [ ] No raw color, hex, font size or arbitrary spacing in components (`grep -rE "#[0-9a-f]{3,6}|\[[0-9]+px\]" src/components src/features`)
- [ ] Accent appears at most once as a filled button per view
- [ ] Contrast checked in light and dark for text, muted text, borders and accent
- [ ] Every interactive atom: 44px target, focus-visible style, disabled and invalid states
- [ ] Every list: loading, empty, error, data states
- [ ] Skip link works; one `h1` per page; headings in order
- [ ] Theme toggle cycles system → light → dark and persists
- [ ] Screenshots of sign-in and the main page in light and dark at 375px and 1280px
