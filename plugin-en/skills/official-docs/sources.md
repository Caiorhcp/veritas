# Official sources per stack

The starting point for step 3 of `official-docs`: the root of the official docs
for each library the Veritas skills cite. With the root in hand,
`firecrawl map <root> --search "<topic>"` finds the page.

Every URL answered 200 on 2026-09-23.

**Source of truth.** Stack conventions that are checked against external docs
declare the URL in `metadata.upstream`. This table repeats those URLs so a lookup
fits in one file. If one changes, change the other in the same PR — the audit
checks both (`audit.md`, step 2).

The "Used in" column cites the stack guides of the `conventions` skill.

## Backend

| Library | Official docs | Used in |
|---|---|---|
| Bun | https://bun.sh/docs | `bun-hono-api` |
| Hono | https://hono.dev/docs | `bun-hono-api` |
| Drizzle ORM / drizzle-kit | https://orm.drizzle.team/docs/overview | `bun-hono-api`, `nextjs` |
| Zod | https://zod.dev | `bun-hono-api`, `nextjs`, `vite` |
| Biome | https://biomejs.dev/guides/getting-started/ | `bun-hono-api` |
| NestJS (includes config, swagger, passport, jwt) | https://docs.nestjs.com/ | `nestjs` (upstream) |
| class-validator | https://github.com/typestack/class-validator | `nestjs` |
| TypeORM | https://typeorm.io/ | `nestjs` |
| Prisma | https://www.prisma.io/docs | `nestjs`, `nextjs` |
| Django | https://docs.djangoproject.com/en/stable/ | `django` (upstream) |
| Django REST Framework | https://www.django-rest-framework.org/ | `django` |

## Frontend

| Library | Official docs | Used in |
|---|---|---|
| React | https://react.dev/reference/react | `vite`, `nextjs`, `atomic-design` |
| Next.js | https://nextjs.org/docs | `nextjs` (upstream) |
| Vite | https://vite.dev/guide/ | `vite` (upstream) |
| React Router | https://reactrouter.com/home | `vite` |
| TanStack Query | https://tanstack.com/query/latest/docs/framework/react/overview | `vite`, `nextjs` |
| SWR | https://swr.vercel.app/docs/getting-started | `nextjs` |
| Axios | https://axios-http.com/docs/intro | `vite` |
| Zustand | https://zustand.docs.pmnd.rs/ | `vite`, `react-native` |
| React Hook Form | https://react-hook-form.com/docs | `vite`, `nextjs` |
| Tailwind CSS | https://tailwindcss.com/docs | `vite`, `nextjs`, `react-native` (through NativeWind) |
| shadcn/ui | https://ui.shadcn.com/docs | `nextjs` |
| TypeScript | https://www.typescriptlang.org/docs/ | every TS one |

## Mobile

| Library | Official docs | Used in |
|---|---|---|
| React Native | https://reactnative.dev/docs/getting-started | `react-native` (upstream) |
| Expo | https://docs.expo.dev/ | `react-native` |
| Expo Router | https://docs.expo.dev/router/introduction/ | `react-native` |
| React Navigation | https://reactnavigation.org/docs/getting-started | `react-native` |
| NativeWind | https://www.nativewind.dev/ | `react-native` |
| AsyncStorage | https://github.com/react-native-async-storage/async-storage | `react-native` |
| MMKV | https://github.com/mrousavy/react-native-mmkv | `react-native` |

## Python

| Library | Official docs | Used in |
|---|---|---|
| Python | https://docs.python.org/3/ | `python`, `django` |
| uv | https://docs.astral.sh/uv/ | `python` |
| Ruff | https://docs.astral.sh/ruff/ | `python` |
| pytest | https://docs.pytest.org/en/stable/ | `python` |
| Pydantic | https://docs.pydantic.dev/latest/ | `python`, `django` |

## Versions

The root points to the newest version. For the project's version:

- **Django**: replace `stable` with the version (`/en/5.2/`).
- **Python**: replace `3` with the version (`/3.11/`).
- **TanStack Query**: replace `latest` with the major only if the project is on
  one older than the current one (`/query/v4/`). The current major redirects to `latest`.
- **Pydantic**: replace `latest` with the version (`/2.9/`).
- **The rest**: use the site's version selector, if there is one. If not,
  confirm in the changelog or at `https://github.com/<org>/<repo>/releases`.

## A library not in the table

Use rung 3 of step 3 (`firecrawl developer`) to find the official site.
If the library became part of a house stack, add its row here through a PR.
