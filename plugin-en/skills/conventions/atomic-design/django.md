# Atomic design in Django (server-rendered templates)

Part of `atomic-design`. Applies when the Django project chose to componentize with
atomic design (`django-templates` asks about it when nothing was decided). The five
levels and the dependency rules of `GUIDE.md` apply the same way; what changes is
where each level lives and how it is called.

## Where each level lives

A component's template and CSS stay **at the same level**, with the same name:

```
core/templates/components/
  atoms/        _button.html   _badge.html   _input.html
  molecules/    _field.html    _card.html    _stat_card.html
  organisms/    _sidebar.html  _header.html  _dialog.html
core/templates/layouts/         base.html, app.html        ← template level
<app>/templates/<app>/          list.html, form.html       ← page level

core/static/css/components/
  atoms/        button.css     badge.css     input.css
  molecules/    field.css      card.css      stat-card.css
  organisms/    sidebar.css    header.css    dialog.css
```

- **A shared component** lives in `core/`. **A component of a single app** lives in
  the app: `<app>/templates/<app>/components/molecules/_x.html`. It moves up to
  `core/` when a second app needs it.
- **A name with a leading `_`:** the file is a piece, not a screen.

## How each level is called

| Level | Called with | Receives |
|---|---|---|
| atom | `{% include "components/atoms/_button.html" with ... only %}` | ready values: text, variant, icon |
| molecule | `{% include ... with ... only %}` | values or a presentation object (a form `field`, for example) |
| organism | `{% include ... with ... only %}` | objects from the view's context; may iterate over a list |
| template | `{% extends "layouts/app.html" %}` | blocks: `{% block content %}` |
| page | the view: `render(request, "app/list.html", ctx)` | the whole context |

## The rules, translated

- **Dependency points down.** An atom includes no other component. A molecule
  includes atoms. If an atom needed to include something, it is at the wrong level.
- **An atom does not know the domain.** `_button.html`, never
  `_save_customer_button.html`.
- **Nobody fetches data.** Here the rule is stricter than in React, where an
  organism may call a service: in Django, "fetching data" means querying the
  database, and only the view does that. Not an organism, not a template tag: an
  inclusion tag that calls the ORM is a query hidden inside the HTML. The organism
  receives the ready list.
- **A layout has no data.** `layouts/app.html` defines the `{% block %}`s and the
  skeleton (sidebar, header, content area). Data comes in through the page.
- **Do not create the level in advance.** A piece used on one screen starts as a
  `{% partialdef %}` inside that page (Django 6). It becomes a file in
  `components/` when a second screen needs it.

## CSS

- **One file per component**, in its level's folder. Every component comes in with
  `layer(components)`. Without the layer, the component class beats Tailwind's
  utilities, and a `class="btn w-full"` loses the `w-full`.
- **Import in the order atoms → molecules → organisms** in the entry CSS
  (`input.css`). A component missing from the `@import` list does not get into the
  bundle. An order exception (an atom that overrides another) is commented on the
  `@import` itself.
- **The component class is the component:** structure, colour, typography, states,
  variants. **The utility is the placement on the page:** grid, space, width,
  alignment. A new variant goes into the component's CSS file, never inline in the
  template.
- **Start from what exists.** Before writing markup, read the files in
  `static/css/components/` and use the classes from there. Never invent a class name
  that does not exist in those files.

## A page that shows everything

It is worth having a `/design-system/` route (only in `DEBUG`, or only for staff)
that renders each component with its variants. It works as a catalogue for whoever
builds the screen, and it shows right away when a CSS change broke another
component.
