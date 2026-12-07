# Security and SEO

## Security checklist

Tick each line or write the reason it does not apply.

- [ ] Every Server Action starts with `requireUser()` (or an explicit public comment).
      An action is a public POST endpoint; hiding the button protects nothing.
- [ ] Every repository query that touches user data filters by `ownerId`/`tenantId`, and a
      service test proves another user gets nothing.
- [ ] Every input crosses a Zod schema before the service uses it (actions, route
      handlers, search params, webhook bodies).
- [ ] `import "server-only"` at the top of `lib/db.ts`, `lib/auth.ts`, `lib/session.ts`,
      every `repository.ts` and `service.ts`.
- [ ] `src/proxy.ts` only does optimistic redirects (cookie present or not). The real check
      is in the page, action or handler. Never trust proxy alone.
- [ ] Secrets only in `src/env.ts` (server). Nothing secret starts with `NEXT_PUBLIC_`.
- [ ] Security headers from `next.config.ts` present on a deployed response
      (`curl -I`): HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
      `Permissions-Policy`; `X-Powered-By` absent.
- [ ] Content-Security-Policy decided: none yet (written down), a static policy in
      `next.config.ts`, or a nonce policy set in `proxy.ts`. A nonce makes every page
      dynamic, so it costs the static shell; choose it when you render third-party or
      user HTML.
- [ ] Webhooks verify the provider's signature on the raw body before parsing.
- [ ] Rate limits on sign-in, sign-up and any endpoint that sends email or costs money
      (Better Auth has a built-in limiter; turn it on with shared storage in production).
- [ ] Errors shown to users never include stack traces, SQL or ids of other users;
      `error.tsx` shows the digest only.
- [ ] Logs never contain passwords, tokens, full card or document numbers. Log the user id,
      not the e-mail.
- [ ] File uploads: size and MIME checked on the server, stored outside the app with
      private URLs ([decisions](decisions.md#file-uploads)).
- [ ] `npm audit --omit=dev` reviewed; Dependabot or Renovate on.

## SEO

1. **Root metadata** in `app/layout.tsx`: `metadataBase` from `BETTER_AUTH_URL` (or a
   dedicated `SITE_URL`), `title: { default, template: "%s | Brand" }`, `description`,
   `openGraph` defaults.
2. **Per page**: `export const metadata` for static pages, `generateMetadata` for dynamic
   ones (it can read `params`). Set `alternates.canonical` on every public page.
3. **Private pages** (`(app)` group, auth pages): `robots: { index: false }`.
4. **`robots.ts` and `sitemap.ts`** generate `/robots.txt` and `/sitemap.xml`; the sitemap
   lists public routes only, and reads dynamic slugs from a cached repository function.
5. **Open Graph images**: a static `opengraph-image.png` per segment, or
   `opengraph-image.tsx` with `ImageResponse` when the image depends on data.
6. **Structured data**: a `<script type="application/ld+json">` rendered by the page, with
   `JSON.stringify(data).replace(/</g, "\\u003c")` to avoid script injection.
7. **Performance is SEO**: `next/image` with `sizes`, `next/font`, no client component at
   the top of a public page unless it needs state.

Done when: view-source of each public page shows title, description, canonical and
`og:` tags; `/robots.txt` and `/sitemap.xml` return 200; private pages carry `noindex`.

## i18n

Only when the person asks for more than one language.

- Put the locale in the first segment: `app/[lang]/...`, with `generateStaticParams`
  returning the supported locales.
- Load dictionaries in a server-only module (`getDictionary(lang)`), as plain JSON per
  locale. Client components receive only the strings they need as props.
- `proxy.ts` redirects `/` to the best locale from `Accept-Language` or a cookie.
- `alternates.languages` in metadata for every localized page; `<html lang={lang}>`.
- Reach for a library (next-intl or similar) when you need plurals, formatting rules or
  translator workflows; check its Next 16 support first.
