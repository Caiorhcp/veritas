# nextjs

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

## Philosophy

App Router (Next.js 14+). Create Server Components by default. Use 'use client' ONLY where hooks or interactivity are needed. Use Server Actions for mutations.

## Technologies

- UI: Styling with Tailwind CSS and shadcn/ui.
- Forms: React Hook Form + Zod for validation.
- Data: SWR or TanStack Query (React Query) on the client side.
- DB (if full stack): Prisma or Drizzle ORM.

## Prohibitions (violation = error)

1. SERVER vs CLIENT COMPONENTS: Create Server Components by default. Add `'use client'` only on the first line of files that use state (`useState`), lifecycle (`useEffect`) or DOM events (`onClick`).
2. DATA MUTATION: Use Server Actions (`'use server'`) for mutations instead of building manual APIs for everything.
3. STYLING: Use Tailwind CSS natively through the `className` property.
4. TYPING: Strong typing with interfaces or types. Do not use `any`.

## Forbidden imports

- `styled-components`
- `@emotion/react`
- `@emotion/styled`
- `redux`
- `@reduxjs/toolkit`
- `react-redux`

## Protected files

- `next.config.ts`
- `next.config.mjs`
- `tailwind.config.ts`
- `src/app/layout.tsx`

## Outside skills

If they are installed, load them without waiting to be asked:

- Component, data fetching or performance → `vercel-react-best-practices`
- Too many boolean props, a reusable component → `vercel-composition-patterns`
- Animation between routes or states → `vercel-react-view-transitions`
- A public page (landing, site, portfolio) → `design-taste-frontend`
- Reviewing UI or accessibility → `web-design-guidelines`

They decide visuals and tactics; stack, libraries and folders belong to this
guide. **In a conflict, this one wins.** What never comes in by itself:
[outside-skills.md](../atomic-design/outside-skills.md).

## Additional resources

- Structure and architecture: [architecture.md](architecture.md)

## Origin

Ported from `scaffold/stacks/nextjs.py` in Veritas v1, where it lived as a string inside Python.
