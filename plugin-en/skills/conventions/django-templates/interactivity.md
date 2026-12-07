# HTMX and Alpine in Django templates

Part of `django-templates`. Applies when the project chose HTMX, Alpine or both.
Each item below already cost a round trip in a house project (jcmotors).

## Who does what

- **HTMX:** the server decides, and the HTML comes back ready. A list filter,
  pagination, a calculation preview, swapping a table row.
- **Alpine:** the state lives only in the browser. Opening a modal, switching tabs,
  showing or hiding, enabling the submit button.

Business rules do not go in Alpine. If the decision depends on database data, it is
HTMX (or reloading the page).

## HTMX

**The response is a partial.** The view renders only the piece that changes:
`render(request, "app/screen.html#result", ctx)` with `{% partialdef result %}` in
the screen's template (Django 6). The same markup serves the whole page and the HTMX
response, with no duplicated file.

**CSRF on an HTMX POST.** Put the token on the base layout's `<body>`, and every
HTMX request carries it:

```html
<body hx-headers='{"X-CSRFToken": "{{ csrf_token }}"}'>
```

**What JS initializes disappears in swapped content.** Icons (Lucide:
`<i data-lucide>`), field masks (IMask) and any other `init` that runs on page load
do not reach the new HTML. Re-apply them on the `htmx:afterSwap` event, with a guard
so they are not applied twice to the same element:

```js
document.body.addEventListener("htmx:afterSwap", () => {
  lucide.createIcons();
  applyMasks();   // the project's function, which already checks whether the field has a mask
});
```

**Action feedback.** An action that goes through the server answers with
`messages` (PRG, or in the partial itself). An action that happens only in the
browser (copying text, for example) answers with a toast. One does not replace the
other.

## Alpine

**`x-cloak` stays outside any `@layer`, with `!important`:**

```css
[x-cloak] { display: none !important; }
```

Inside `@layer base`, it loses to any component that defines `display` (a `flex`
backdrop in `@layer components`), and the modal flashes on every load. Every `fixed`
element Alpine hides (modal backdrop, toast) gets `x-cloak`.

**A modal with a form.** The modal's `<form>` is a sibling of the rest of the page,
never nested in another `<form>`.

**Form state on the `<form>`.** The `x-data` goes on the `<form>`, not on the field.
A submit button that depends on that state starts `disabled` in the HTML, besides the
`x-bind:disabled`: if the JS does not load, it does not end up clickable by mistake.

**`x-on:` and `:attr` do not go through widget-tweaks' `render_field`** (see the
Forms section of `GUIDE.md`). Put the handler on a hand-written element: the event
bubbles up to it.

## Without JS, it still works

A mask is a typing convenience, not validation: the form field validates. HTMX and
Alpine improve the screen, but the form has to work with JS turned off (a normal
submission, server-side validation).
