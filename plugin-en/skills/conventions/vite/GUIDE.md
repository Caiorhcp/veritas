# vite

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

## Philosophy

**MVP FOCUS:** prepare a WORKING boilerplate, not just empty folders. Routing, global state, the HTTP client and an example form must work and be navigable on the first `npm run dev`.

**STRUCTURE:** React with Functional Components and Hooks. Separate logic into custom hooks.

## Technologies

**TECHNOLOGIES/LIBS:**

- Routes: react-router-dom.
- UI: Tailwind CSS.
- Global state: Zustand.
- Data/API: Axios + TanStack Query.
- Forms: React Hook Form + Zod.
- Icons: lucide-react.
- Imports: always through the `@/` alias.

## Prohibitions (violation = error)

1. **WORKING BOILERPLATE:** the generated files must compile and run without errors as soon as the features agent starts working. No imports of libraries that are not installed.
2. **STATE MANAGEMENT:** Zustand ONLY for global state (`src/store/`). Local state uses only native hooks (`useState`, `useReducer`).
3. **API CALLS:** use the `@/api/client` client. Every new call becomes a function in `src/services/`, typed in `src/types/`, consumed through a TanStack Query hook.
4. **COMPONENTS:** clean Functional Components, with no fetch logic inside `components/ui`.
5. **STYLING:** Tailwind through `className`, a modern design even in mocked components.
6. **TYPING:** strong, with interfaces/types in `src/types/`. Never `any`.
7. **NAVIGATION:** every new screen goes into `src/pages/` and gets a route in `src/routes/AppRoutes.tsx`.

## Forbidden imports

- `styled-components`
- `@emotion/react`
- `@emotion/styled`
- `redux`
- `@reduxjs/toolkit`
- `react-redux`
- `mobx`
- `mobx-react`

## Protected files

- `vite.config.ts`
- `tsconfig.app.json`
- `src/index.css`
- `src/api/client.ts`
- `src/context/ConfigContext.tsx`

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

Ported from `scaffold/stacks/vite.py` in Veritas v1, where it lived as a string inside Python.
