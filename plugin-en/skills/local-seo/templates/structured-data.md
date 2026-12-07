# Structured data per location (JSON-LD)

One JSON-LD block per location page, describing that location only. Paths (`/locations/`), slugs and field names below are examples: use the project's own routes, slugs and language. Values come from the single location data source, never typed twice. Validate one page in the [Rich Results Test](https://search.google.com/test/rich-results) and the [Schema Markup Validator](https://validator.schema.org/) after deploying.

Google-supported properties for LocalBusiness are listed in [Google's LocalBusiness docs](https://developers.google.com/search/docs/appearance/structured-data/local-business): `name` and `address` are required; `url`, `telephone`, `geo` (≥ 5 decimals), `openingHoursSpecification`, `image`, `priceRange` (< 100 characters), `department` are recommended. Google's docs also recommend the Organization fields for the brand.

## Shared data shape

```ts
// src/data/locations.ts (or a CMS / Django model with the same fields)
// Fields marked ? may be unknown at first: omit them from the output instead of using placeholders.
export type Location = {
  slug: string;               // "campinas-cambui"
  name: string;               // real-world name, same as on GBP
  type: string | string[];    // most specific schema.org type, e.g. "MedicalClinic"
  street: string; locality: string; region: string; postalCode?: string; country: string; // "BR"
  phone?: string;             // "+55 19 0000-0000"; omit if unconfirmed
  lat?: number; lng?: number; // 5+ decimals
  hours?: { days: string[]; opens: string; closes: string }[]; // days: "Monday".."Sunday"
  image?: string;             // absolute URL of a real photo of this location
  mapsUrl?: string;           // the location's Google Maps URL
};
```

## Builder (framework-agnostic)

```ts
// lib/seo.ts  (Vite: read import.meta.env.VITE_SITE_URL instead of process.env)
// Read the canonical host from wherever the project keeps it; fail loudly rather than emit "undefined/..." URLs.
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? (() => { throw new Error("NEXT_PUBLIC_SITE_URL is not set"); })();

export function locationJsonLd(loc: Location, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": loc.type,
    "@id": `${siteUrl}/locations/${loc.slug}#business`,
    name: loc.name,
    url: `${siteUrl}/locations/${loc.slug}`,
    ...(loc.phone ? { telephone: loc.phone } : {}),
    ...(loc.image ? { image: loc.image } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: loc.street,
      addressLocality: loc.locality,
      addressRegion: loc.region,
      ...(loc.postalCode ? { postalCode: loc.postalCode } : {}),
      addressCountry: loc.country,
    },
    ...(loc.lat != null && loc.lng != null ? { geo: { "@type": "GeoCoordinates", latitude: loc.lat, longitude: loc.lng } } : {}),
    ...(loc.hours?.length ? { openingHoursSpecification: loc.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })) } : {}),
    ...(loc.mapsUrl ? { hasMap: loc.mapsUrl } : {}),
    parentOrganization: { "@id": `${siteUrl}/#organization` },
  };
}

// Serialize safely: escape "<" so data can never close the script tag.
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
```

Leave out `aggregateRating` and `review`: on the business's own pages they are self-serving and not eligible for review rich results.

## Next.js (App Router)

```tsx
// app/locations/[slug]/page.tsx — Server Component, so the JSON-LD is in the first HTML response
import { notFound } from "next/navigation";
import { locations } from "@/data/locations";
import { SITE, locationJsonLd, toJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return locations.map((l) => ({ slug: l.slug }));
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loc = locations.find((l) => l.slug === slug);
  if (!loc) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(locationJsonLd(loc, SITE)) }} />
      {/* page content: see templates/location-page.md */}
    </>
  );
}
```

`params` is a Promise in Next.js 15 and later; in Next.js 14 it is a plain object. Check the installed version in `package.json` and match the project's existing pages.

**Pages Router**: render the same `<script>` inside the page component (or `next/head`) and build the paths with `getStaticPaths` + `getStaticProps`.

## Vite + React SPA

```tsx
// src/pages/LocationPage.tsx
import { useParams } from "react-router-dom";
import { locations } from "@/data/locations";
import { locationJsonLd, toJsonLd } from "@/lib/seo";

export default function LocationPage() {
  const { slug } = useParams();
  const loc = locations.find((l) => l.slug === slug);
  if (!loc) return <NotFound />; // also make the server/prerender return 404 for unknown slugs
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(locationJsonLd(loc, import.meta.env.VITE_SITE_URL)) }} />
      {/* page content */}
    </>
  );
}
```

This only reaches crawlers after JavaScript runs. Prerender the location routes at build time so the block is in the static HTML (choose a prerender approach that fits the project; confirm it emits one HTML file per location route and check the output in `dist/`).

## Django templates

```python
# locations/views.py
import json
from django.shortcuts import get_object_or_404, render
from django.utils.safestring import mark_safe
from .models import Location

def location_detail(request, slug):
    loc = get_object_or_404(Location, slug=slug)
    data = loc.to_jsonld(site_url=request.build_absolute_uri("/").rstrip("/"))  # same shape as the builder above
    jsonld = mark_safe(json.dumps(data, ensure_ascii=False).replace("<", "\\u003c"))
    return render(request, "locations/detail.html", {"loc": loc, "jsonld": jsonld})
```

```django
{# templates/locations/detail.html #}
{% extends "base.html" %}
{% block extra_head %}
<script type="application/ld+json">{{ jsonld }}</script>
{% endblock %}
```

`build_absolute_uri` trusts the request host; make sure `ALLOWED_HOSTS` is set, or use a `SITE_URL` setting for the canonical host. Django's `json_script` filter outputs `type="application/json"`, which is not JSON-LD; use the pattern above.

## Organization (once, on the home page)

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.example.com/#organization",
  "name": "<Brand>",
  "url": "https://www.example.com",
  "logo": "https://www.example.com/logo.png",
  "sameAs": ["<official social profile URLs>"]
}
```
