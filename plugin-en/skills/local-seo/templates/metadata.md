# Metadata, sitemap and robots per stack

## Patterns

| Element | Location page | Home (single location) | Service page |
|---|---|---|---|
| Title (≈ 50–60 chars) | `<Service> in <Neighborhood>, <City> \| <Brand>` | `<Main service> in <City> \| <Brand>` | `<Service> in <City or region> \| <Brand>` |
| Meta description (≈ 140–160 chars) | What this location offers + one concrete local detail + action ("Open Saturdays. Book online.") | Same idea for the business | Service benefit + where it is offered |
| H1 | `<Service/category> in <Neighborhood>, <City>` | `<Main service> in <City>` | `<Service> in <City>` |

Write the patterns in the site's language with its natural grammar (Portuguese: "Laboratório no Cambuí, Campinas", "em Barão Geraldo"); store a ready-made place phrase per location if prepositions vary. Lengths are display guidance, not rules; Google may rewrite titles and snippets. Every title and description is unique across the site.

## Next.js (App Router)

```tsx
// app/locations/[slug]/page.tsx
import type { Metadata } from "next";
import { locations } from "@/data/locations";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const loc = locations.find((l) => l.slug === slug);
  if (!loc) return {};
  return {
    title: `${loc.mainService} in ${loc.neighborhood}, ${loc.locality} | ${loc.brand}`,
    description: loc.metaDescription, // written per location, not generated from a template
    alternates: {
      canonical: `/locations/${loc.slug}`, // resolved against metadataBase
      // languages: { "pt-BR": `/pt/unidades/${loc.slug}`, "en": `/locations/${loc.slug}` }, // only with real variants
    },
    openGraph: { title: `${loc.name} — ${loc.locality}`, url: `/locations/${loc.slug}`, images: [loc.image] },
  };
}
```

Set `metadataBase` to the canonical host (from an env variable or a constant the project already has; if none exists, add one and say so in the report) in `app/layout.tsx` so relative canonicals become absolute on the production host.

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { locations } from "@/data/locations";
import { SITE } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE },
    { url: `${SITE}/locations` },
    ...locations.map((l) => ({ url: `${SITE}/locations/${l.slug}`, lastModified: l.updatedAt })),
  ];
}
```

If `public/robots.txt` already exists, edit it instead; do not add `app/robots.ts` next to it (both would answer `/robots.txt`). Same for `public/sitemap.xml` vs `app/sitemap.ts`.

```ts
// app/robots.ts
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE}/sitemap.xml` };
}
```

Pages Router: set `<title>`, `<meta name="description">` and `<link rel="canonical">` with `next/head` in each page; generate the sitemap in a build script or `getServerSideProps` on `pages/sitemap.xml.ts`.

## Vite + React SPA

React 19 hoists `<title>`, `<meta>` and `<link>` rendered anywhere in the tree into `<head>`. On React 18, use the head manager the project already has (for example `react-helmet-async`); check `package.json` first.

```tsx
// inside LocationPage (React 19)
<title>{`${loc.mainService} in ${loc.neighborhood}, ${loc.locality} | ${loc.brand}`}</title>
<meta name="description" content={loc.metaDescription} />
<link rel="canonical" href={`${import.meta.env.VITE_SITE_URL}/locations/${loc.slug}`} />
```

Without prerendering, crawlers that do not run JavaScript see only `index.html`'s title. Prerender location routes, then check each generated HTML file contains its own title and canonical.

Sitemap and robots: generate `public/sitemap.xml` from the location data in a small build script (run before `vite build`), and keep `public/robots.txt` static with the `Sitemap:` line.

## Django templates

```django
{# base.html #}
<html lang="{{ LANGUAGE_CODE|default:'en' }}">
<head>
  <title>{% block title %}{{ site_name }}{% endblock %}</title>
  <meta name="description" content="{% block meta_description %}{% endblock %}">
  <link rel="canonical" href="{% block canonical %}{{ request.build_absolute_uri }}{% endblock %}">
  {% block extra_head %}{% endblock %}
</head>
```

```django
{# locations/detail.html #}
{% block title %}{{ loc.main_service }} in {{ loc.neighborhood }}, {{ loc.city }} | {{ brand }}{% endblock %}
{% block meta_description %}{{ loc.meta_description }}{% endblock %}
{% block canonical %}{{ site_url }}{% url 'location_detail' loc.slug %}{% endblock %}
```

The default canonical above includes query strings; override it on pages that receive tracking parameters, or build it from a `SITE_URL` setting plus `request.path`.

Sitemap: `django.contrib.sitemaps` with a `Sitemap` class whose `items()` returns the locations and `location()` returns each `get_absolute_url()`; wire it in `urls.py`. Robots: a static file or a `TemplateView` with `content_type="text/plain"`.
