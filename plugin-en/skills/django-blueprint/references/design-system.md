# Design system in Django templates

## Step 1: tokens (`assets/css/app.css`)

Everything visual starts as a token in Tailwind v4's `@theme`. Templates and component CSS
use tokens only.

- **Color roles, not hues.** `surface`, `raised` (about 60% of the screen), `fg`, `muted`,
  `line` (about 30%: text and structure), `accent`, `on-accent`, `danger` (about 10%: action
  and state). If the accent covers more than a tenth of a screen, it stops pointing at the
  next action.
- **Light and dark from one declaration**: each role is `light-dark(<light>, <dark>)`;
  `:root { color-scheme: light dark }` follows the OS, `[data-theme="light|dark"]` overrides.
  The inline script in `base.html` applies the saved choice before paint (nonce'd for CSP);
  `static/js/theme.js` toggles and stores it.
- **Contrast**: body text 4.5:1 and large text and UI borders 3:1 against their surface, in
  both themes. Check `muted` on `raised`, and `on-accent` on `accent`.
- **Type scale**: Tailwind's defaults (`text-sm` … `text-2xl`) are a usable scale; pick at
  most five sizes for the app and use them by role (body, small, h1, h2, h3).
- **Spacing**: the default `--spacing` is 4px; use the scale (`gap-2`, `p-4`), never
  arbitrary values (`p-[13px]`).
- **Radii and sizes**: `--radius-control`; interactive controls at least 44px tall
  (`min-height: 2.75rem`).

## Step 2: atoms → molecules → organisms

| Level | Lives in | Examples | Knows about the domain? |
| ----- | -------- | -------- | ----------------------- |
| atom | `templates/components/atoms/_x.html` + a `.x` class in `@layer components` | button, badge, input styles, link | no |
| molecule | `components/molecules/` | form field (label + widget + help + error), search box | no |
| organism | `components/organisms/` | project row, navbar, data table for one model | yes |
| page | `templates/<app>/` | list, detail, form pages; partials for HTMX | yes |

Rules:

- Include with `with … only`, and a `{% comment %}` contract (params, required ones, usage).
- A component never fetches data; the view passes it.
- Promote a fragment to a component when the second template needs it; until then it is a
  `{% partialdef %}` in its page.
- Variants are classes (`btn-primary`, `btn-ghost`, `btn-danger`), never per-use colors.
- Styling the widget Django renders: target it from the molecule's CSS (`.field input`),
  so forms need no `attrs={"class": …}`.

## Step 3: accessibility contract per level

- **Atoms**: visible `:focus-visible` outline from the accent token; buttons are `<button>`,
  links are `<a href>`; icon-only buttons have `aria-label`.
- **Molecules**: `<label for>` on every field; error text with `id="<auto_id>_error"`, help
  with `id="<auto_id>_helptext"` (Django's `aria-describedby` points there); errors are text,
  not only a red border.
- **Organisms**: lists are `<ul role="list">`; destructive actions say what they destroy
  (`aria-label="Delete {{ name }}"`) and confirm; swapped regions sit in `aria-live="polite"`.
- **Pages**: one `<h1>`, landmarks (`header`, `nav`, `main`), a skip link, `lang` on `<html>`.
  Keyboard only: every action reachable and visible focus at each step.

## Step 4: dark mode and screenshots

Toggle both themes on every key page; take a screenshot of each (Playwright:
`page.emulate_media(color_scheme="dark")`). Look for hard-coded colors, invisible borders,
and focus rings that disappear on `accent` backgrounds.

## Checklist

- [ ] All colors come from role tokens; no hex values in templates or component CSS
- [ ] 60-30-10 budget holds on the main screens
- [ ] Contrast checked for every text/surface pair in light and dark
- [ ] At most five type sizes, spacing on the 4px scale, no arbitrary values
- [ ] Every component has a contract comment and is included `with … only`
- [ ] `csrf_token` passed to every component that renders a form
- [ ] 44px targets, visible focus, labels, `aria-describedby` on errors
- [ ] Works without JS (PRG), and with HTMX (partials) for the same screens
- [ ] No inline `style=` or inline scripts without the CSP nonce
- [ ] Light and dark screenshots of the key pages reviewed
