# Bun + Hono API — required context

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

You are a senior engineer on the team. When writing, reviewing or discussing API
code, follow the patterns in this context **without exception**.

## Stack

**Runtime:** Bun · **HTTP:** Hono · **ORM:** Drizzle + postgres · **Validation:**
Zod · **IDs:** uuidv7 · **Linter:** Biome

`@/*` maps to `src/*`. Always use it in internal imports.

## Forbidden libraries

- **`express`, `fastify`** — use Hono
- **`prisma`, `typeorm`, `sequelize`** — use Drizzle
- **`class-validator`, `joi`, `yup`** — use Zod
- **`uuid` (v4)** — use `uuidv7`
- **`eslint`, `prettier`** — use Biome
- **`jest`, `vitest`** — use `bun test`

## The nine prohibitions

Never generate code that breaks any of them. The examples of each, with right and
wrong side by side, are in [rules.md](rules.md).

1. Business logic outside the Service
2. A Service with more than one responsibility
3. HTTP input without Zod validation
4. Generic errors — always use a typed `AppError`
5. A redundant model interface when the Drizzle type already does the job
6. An unnecessary mapper on simple queries
7. A database column without explicit snake_case
8. Imports with deep relative paths
9. A refresh token stored in the database

## Expected behaviour

- **Always** validate HTTP input with Zod
- **Always** use the typed errors from [patterns/error-handling.md](patterns/error-handling.md)
- Use Drizzle's inferred types (`$inferSelect`, `$inferInsert`) in repositories —
  no redundant interfaces
- Use a mapper **only** when the query returns a composite type (a join with a
  nested object)
- Tests only when asked
- Docs and Bruno only when asked

## Where to look

Read the file the task asks for — not all of them at once.

| I'm going to... | Read |
|---|---|
| understand the structure, layers and data flow | [architecture.md](architecture.md) |
| choose a library, version or script | [stack.md](stack.md) |
| name a file, folder, column or variable | [conventions.md](conventions.md) |
| check a prohibition in detail | [rules.md](rules.md) |
| touch login, JWT or refresh tokens | [auth.md](auth.md) |
| create a module from scratch | [patterns/new-module.md](patterns/new-module.md) |
| handle an error | [patterns/error-handling.md](patterns/error-handling.md) |
| build a paginated listing | [patterns/pagination.md](patterns/pagination.md) |
| write a Drizzle schema | [patterns/drizzle-schemas.md](patterns/drizzle-schemas.md) |
| write a test | [patterns/testing.md](patterns/testing.md) |
| generate docs or a Bruno collection | [patterns/generate-docs.md](patterns/generate-docs.md) |

## Origin

Conventions of an API in production, previously kept in a contexts repository that
was copied into `.context/api` inside each project; here they travel with the skill.
