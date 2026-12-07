# Front end: templates, HTMX, Alpine, Tailwind v4

## The request cycle

1. Every screen works without JavaScript: real `<form method="post" action="…">`, POST →
   redirect → GET (PRG) on success, the same page re-rendered with errors on failure.
2. HTMX upgrades it: the same form carries `hx-post`, `hx-target`, `hx-swap`. The view
   checks `request.htmx` (from `django-htmx`) and returns a fragment instead of redirecting.
3. The fragment is a `{% partialdef name inline %}` block of the page itself, rendered with
   `render(request, "app/page.html#name", ctx)`. One template, one source of truth; the test
   asserts the fragment has no `<html`.

```python
context = {"form": form, "projects": selectors.projects_for(request.user)}
return render(request, f"{PAGE}#project-section" if request.htmx else PAGE, context)
```

## Rules that prevent the usual bugs

- **CSRF**: `<body hx-headers='{"X-CSRFToken": "{{ csrf_token }}"}'>` covers every HTMX
  request; real forms still carry `{% csrf_token %}` for the no-JS path.
- **`include … only`** isolates components, and drops `csrf_token`: pass it explicitly
  (`with project=p csrf_token=csrf_token only`). The test client skips CSRF checks, so test
  the token count in the HTML, as the starter does.
- **Status codes**: htmx 2 does not swap 4xx/5xx responses by default. Return 200 with the
  form errors for validation failures; use 4xx only when nothing should be swapped.
- **Swap targets**: `hx-target="closest li"` + `hx-swap="outerHTML"` for row actions; the
  delete view returns an empty 200 so the row disappears.
- **Focus and announcements**: wrap swapped regions in `aria-live="polite"`; after a swap
  that removes the focused element, move focus with `hx-on`-free code (a small script that
  listens to `htmx:afterSwap`) so the CSP stays strict.
- **History**: use `hx-push-url="true"` only for navigations (filters, pagination), and make
  the pushed URL render the full page on a normal GET.
- **No logic in templates**: display-only `if`/`for`/filters. Calculations go to the model,
  the selector or the view context. A template tag that queries the database is a hidden N+1.

## Alpine, when and how

Use Alpine for state that never needs the server: a menu, a tab, a dialog, a character
counter. With the starter's CSP, load the CSP build (`@alpinejs/csp`) and register
components with `Alpine.data()` in a static file; inline expressions that call methods
work, arbitrary JS strings do not. Server state stays in HTMX responses.

## Components: plain includes or django-cotton

| | `{% include "…" with … only %}` + `{% partialdef %}` | django-cotton |
| - | --- | --- |
| Dependency | none (Django 6.0+ has partials built in) | third-party package and a template loader |
| Syntax | `{% include %}` with a documented contract | `<c-button variant="ghost">…</c-button>` |
| Slots | one: pass prerendered HTML, or use `{% block %}` in a layout | named slots, attribute pass-through |
| Best for | small libraries, teams that read Django templates | large component libraries with slots everywhere |

**Default: plain includes.** Choose cotton when more than a handful of components need
named slots or attribute pass-through (`hx-*` forwarded to a button). Record it in an ADR;
mixing both styles in one project is the worst outcome.

Contract at the top of every component:

```django
{% comment %}
Button atom.
Params: label (required); type "submit"|"button" (default submit);
        variant "primary"|"ghost"|"danger" (default primary).
Usage:  {% include "components/atoms/_button.html" with label="Save" only %}
{% endcomment %}
```

## Forms in templates

- Labels and help text on the model field; screen-specific labels in the form's `Meta`.
- Placeholder, autofocus and classes in the template or CSS, not `widget.attrs`.
- Render fields through the field molecule (label, widget, help, error). Django adds
  `aria-describedby` and `aria-invalid` to widgets; the molecule's ids (`<auto_id>_helptext`,
  `<auto_id>_error`) match them.
- Show `{{ form.non_field_errors }}`: constraint errors spanning fields land there.

## Tailwind v4 without a Node app

- `assets/css/app.css` is the entry: `@import "tailwindcss";`, `@source` for `templates/`
  and `apps/` (class names in Python), tokens in `@theme`, components in `@layer components`.
- `npm run build` (the `@tailwindcss/cli`) writes `static/css/app.css`; `npm run dev` watches.
  The output is git-ignored and built in CI and in the Dockerfile's assets stage.
- No Node at all: the standalone Tailwind CLI binary or `django-tailwind-cli` give the same
  output; pin the version either way.
- Class names must appear whole in templates: `btn-{{ variant }}` works only because `.btn-*`
  are plain CSS in `@layer components`, not generated utilities.

## Vendor JS

htmx is copied from `node_modules` into `static/vendor/` by the build script and served by
WhiteNoise with a hashed name. No CDN: the CSP stays `'self'` and pages work offline in dev.
