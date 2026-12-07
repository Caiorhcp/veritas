# Examples — responsiveness

Supporting file for the `responsiveness` guide. Each block is a starting point: the
colour, space and size values come from the project's tokens
([colors](../colors/GUIDE.md), [type-and-spacing](../type-and-spacing/GUIDE.md)).

## A grid that does not overflow

```css
/* mobile: one column that can shrink below its widest content */
.cards { display: grid; gap: var(--space-4); grid-template-columns: minmax(0, 1fr); }
/* from here up, as many columns of at least 16rem as fit */
@media (min-width: 40rem) {
  .cards { grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
}
```

Tailwind: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`. The `grid-cols-1` class
is what turns the implicit column (`auto`) into `minmax(0, 1fr)`;
`grid gap-4 md:grid-cols-2` alone leaves mobile with no declared column.

A project with many grids like this: one base rule solves them all, and utilities
keep winning by being in a higher layer:

```css
@layer base { .grid > * { min-width: 0; } }
```

## Container query

```css
.slot { container-type: inline-size; }
.card { display: grid; gap: var(--space-3); }
@container (min-width: 28rem) {
  .card { grid-template-columns: 8rem minmax(0, 1fr); }
}
```

Tailwind v4: `<div class="@container"><article class="grid @md:grid-cols-[8rem_1fr]">`.

## Table and code block

```html
<div class="table-scroll" role="region" aria-label="Plans" tabindex="0">
  <table>…</table>
</div>
```

```css
.table-scroll { overflow-x: auto; }
pre { overflow-x: auto; max-width: 100%; }
.free-text { overflow-wrap: anywhere; }
```

`tabindex="0"` with `role="region"` and a name lets keyboard users scroll the table;
without it, the hidden part is unreachable.

## Mobile menu (React)

A simple disclosure: the list drops below the header, without trapping focus.

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation'; // Vite: useLocation().pathname

export function MobileMenu({ links, label }: { links: { href: string; label: string }[]; label: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const route = usePathname();

  useEffect(() => setOpen(false), [route]);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLAnchorElement>('nav a')?.focus();
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key !== 'Escape' : root.current?.contains(e.target as Node)) return;
      setOpen(false);
      if (e instanceof KeyboardEvent) button.current?.focus();
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={root} className="md:hidden">
      <button ref={button} type="button" aria-expanded={open} aria-controls="mobile-menu"
        aria-label={label} onClick={() => setOpen((o) => !o)} className="size-11">
        {/* menu / close icon */}
      </button>
      <nav id="mobile-menu" aria-label={label} hidden={!open} className="absolute inset-x-0 top-full">
        <ul>{links.map((l) => <li key={l.href}><a href={l.href} className="block px-3 py-3">{l.label}</a></li>)}</ul>
      </nav>
    </div>
  );
}
```

The header containing the menu needs `position: sticky` or `relative` for the
`absolute` to anchor to it.

## Django partial

```django
{# templates/components/table_scroll.html #}
<div class="table-scroll" role="region" aria-label="{{ label }}" tabindex="0">
  <table>
    <thead><tr>{% for c in columns %}<th scope="col">{{ c }}</th>{% endfor %}</tr></thead>
    <tbody>
      {% for row in rows %}
        <tr>{% for value in row %}<td>{{ value }}</td>{% endfor %}</tr>
      {% endfor %}
    </tbody>
  </table>
</div>
```

```django
{% include "components/table_scroll.html" with label="Orders" columns=columns rows=rows %}
```

The meta viewport lives in `base.html`, once:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

## React Native

```tsx
import { FlatList, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function Catalog({ items }: { items: Item[] }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const columns = width >= 900 ? 3 : width >= 600 ? 2 : 1; // tablet from ~600dp
  return (
    <FlatList
      key={columns} // FlatList does not accept changing numColumns without remounting
      data={items}
      numColumns={columns}
      contentContainerStyle={{ paddingBottom: insets.bottom + 16, paddingHorizontal: 16 }}
      renderItem={({ item }) => <View style={{ flex: 1, margin: 8 }}><ItemCard item={item} /></View>}
    />
  );
}
```

The app needs a `SafeAreaProvider` at the root.

## Measuring horizontal scrolling

Run it in the console (or through Playwright/DevTools) at each width. `WIDTH` is the
width you requested for the window:

```js
((WIDTH) => {
  const culprits = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.right <= WIDTH + 1) return false;
    // whatever is inside a block that scrolls or clips does not count
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
      if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return false;
    return true;
  });
  return {
    overflows: document.documentElement.scrollWidth > WIDTH,
    scrollWidth: document.documentElement.scrollWidth,
    culprits: culprits.slice(0, 10).map((el) => `${el.tagName.toLowerCase()}.${el.className} → ${Math.round(el.getBoundingClientRect().right)}px`),
  };
})(360);
```

The first culprit on the list is usually the parent of all the others: fix it there.
