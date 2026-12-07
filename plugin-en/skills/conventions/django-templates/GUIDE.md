# Django templates — the server-rendered front end

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

The house does not have a reference project for the Django front end yet. So this
guide does not impose an architecture: it **reads what the project already
decided**, and **asks** when nothing was decided. The rules in the "Always" section
apply in every case.

The backend (view, service, model) stays in [django](../django/GUIDE.md). Where each
component level lives is in [atomic-design](../atomic-design/GUIDE.md), file
`django.md`.

## 1. Read before asking

Look, in this order:

1. The project's `CLAUDE.md`: a decided front-end section is worth more than this
   guide.
2. `templates/components/` and `base.html` or `layouts/`: how the project already
   breaks up its screens.
3. `static/css/`: CSS per component (`components/atoms/...`) or utilities directly
   in the HTML.
4. `pyproject.toml` and `package.json`: `tailwindcss`, `django-widget-tweaks`,
   `django-crispy-forms`, `htmx`, `alpinejs`.

**Found a pattern:** follow it, and do not ask what the code already answers.
Diverge from the project's pattern only on explicit request.

## 2. Ask when nothing was decided

**In keep mode** (`veritas-en:existing-project`), these questions are not asked:
follow the most similar existing screen, even if the project mixes patterns. They
serve a new project, a new front end in a house project, or a remodel.

Ask the questions when:

- the project, or the screen's area, has no front end yet;
- the person asked to "componentize" or "build from scratch";
- what exists contradicts itself (e.g. `components/` and `v2/` with different
  patterns).

All three at once, in a single message, before writing markup:

1. **Componentize?**
   - **Atomic design:** `atoms/`, `molecules/` and `organisms/` folders, in the
     template and in the CSS. See [atomic-design](../atomic-design/GUIDE.md) →
     `django.md`.
   - **A single folder:** `templates/components/_name.html`, no levels.
   - **No components:** a simple or throwaway screen, everything in the page itself.
2. **CSS:**
   - **Component classes:** one CSS file per component (`.btn`, `.card`), and
     Tailwind utilities only for placement.
   - **Utilities directly in the HTML:** no file per component.
3. **Interactivity:**
   - **HTMX:** swap a piece of the screen with a server response.
   - **Alpine:** state only in the browser (modal, tab, toggle).
   - **Both.**
   - **Neither:** the page reloads, forms with PRG.

Offer as the default atomic design, component classes and HTMX with Alpine. It is
the combination most tested in the house (jcmotors), but the choice is the
person's.

**Record the answer** in the project's `CLAUDE.md`, in a "Front end" section. That
is what makes the next task land on step 1 and not ask again.

Chose HTMX or Alpine: read [`interactivity.md`](interactivity.md) before writing the
first `hx-` or `x-` attribute.

## 3. Always

These apply with any answer to the questions.

**A component has a contract.**

- Every component `{% include %}` uses `with ... only`. Without `only`, the
  component starts depending on the page's context by accident.
- The top of the file says, in a `{% comment %}`, what it receives, which
  parameters are required and an example of use.

**CSRF in a component with a form.** With `only`, the `csrf_token` does not come
along: pass `csrf_token=csrf_token` explicitly. Without it, `{% csrf_token %}` comes
out empty and every submission returns 403. Django only warns in the console, and
the test client does not check CSRF, so the test does not catch it.

**Logic outside the template.** The template holds only display logic: `{% if %}`
to show or hide, `{% for %}` over a ready list, a filter to format. Calculating,
deciding state, aggregating or filtering a queryset goes to the model
(`@property`, `is_*()`), a presenter, the form or the view's context. A template tag
that queries the database is a hidden query: the view delivers the data.

**A one-file fragment uses the native partial.** In Django 6:
`{% partialdef name %}` and `{% partial name %}`. It also serves as an HTMX
response: `render(request, "app/screen.html#name", ctx)`. It becomes its own file in
`components/` when a second template needs it.

**Forms.**

- The label and `help_text` live in the model; a label specific to one screen, in
  the form's `Meta.labels`.
- `placeholder`, `autofocus` and CSS classes live in the template, never in
  `attrs=` in `forms.py`. A behaviour attribute (`step`, `min`, `inputmode`,
  `maxlength`) may stay in the form.
- `{{ form.non_field_errors }}` shows on the screen: a constraint error across more
  than one field does not land on any field.
- With `django-widget-tweaks`: field by field, with `{% render_field %}` or the
  project's field component, never `{{ form }}` or `as_p`. An attribute with `:`
  (`x-on:change`, `:class`, `@click`) does not go through `render_field`: it comes
  out rendered wrong and with no error. Put the handler on a hand-written element.

**A link with no destination renders inert.** A menu item or button whose screen
does not exist yet gets a visible disabled state, never `href="#"`.

**Accessibility.** Every field has a `<label for>`. The field's error goes in
`id="{{ field.auto_id }}_error"`, which is where Django's `aria-describedby` points.
An icon alone on a button needs an `aria-label`.

## Outside skills

If they are installed, load them without waiting to be asked:

- A public page (landing, site, portfolio) → `design-taste-frontend`
- An existing site that looks generic → `design-taste-frontend` (redesign is now
  part of it)
- Reviewing UI or accessibility → `web-design-guidelines`

They decide visuals; the answers from step 2 and the "Always" rules belong to this
guide. **In a conflict, this one wins.** What never comes in by itself:
[outside-skills.md](../atomic-design/outside-skills.md).

## Origin

Veritas skill bank, guide `django-templates`. Created on 2026-09-23. The "Always"
rules were taken from the jcmotors `CLAUDE.md`, where each came from a real defect
(the empty CSRF in the payment partial, the `x-on:` attribute mangled by
widget-tweaks). The architecture choice stayed a question because the house does
not have a reference project yet. Native partials checked in the Django 6.0 release
notes.

Corrections go through a PR to the repository, not by editing the local copy.
