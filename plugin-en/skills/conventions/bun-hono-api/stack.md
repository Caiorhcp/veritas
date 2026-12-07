# Stack

These are the only libraries authorized for each responsibility. Do not add
alternatives without the team's approval.

## Dependency table

| Responsibility | Library | Minimum version | Why |
|---|---|---|---|
| Runtime | `bun` | 1.x | Performance, native tooling (test, bundler) |
| HTTP framework | `hono` | 4.x | Light, typed, simple middleware |
| ORM | `drizzle-orm` | 0.30+ | Type-safe, no magic, explicit SQL |
| Postgres driver | `postgres` | 3.x | Light, compatible with Drizzle. Exception for a throwaway project or an explicit request: see `patterns/drizzle-schemas.md` |
| Migrations | `drizzle-kit` | — | Generating and applying migrations |
| HTTP validation | `zod` + `@hono/zod-validator` | — | Validation and type inference together |
| IDs | `uuidv7` | — | Time-sortable UUIDs |
| Linter/Formatter | `biome` | — | Replaces ESLint + Prettier |

## Forbidden libraries

- ❌ `express`, `fastify` — use Hono
- ❌ `prisma`, `typeorm`, `sequelize` — use Drizzle
- ❌ `class-validator`, `joi`, `yup` — use Zod
- ❌ `uuid` (v4) — use `uuidv7`
- ❌ `eslint`, `prettier` — use Biome
- ❌ `jest`, `vitest` — use `bun test`

## Available scripts

```bash
bun run http:dev       # Dev server with watch
bun run http:start     # Production

bun run db:generate    # Generates migrations from the schema
bun run db:migrate     # Applies pending migrations
bun run db:studio      # Drizzle Studio UI

bun test               # Runs every test
bun run check          # Lint + format (Biome)
```

## Path alias

`@/*` maps to `src/*`. Always use it in internal imports:

```ts
// ✅ correct
import { db } from '@/infra/database/drizzle';
import { NotFoundError } from '@/modules/shared/errors';

// ❌ wrong
import { db } from '../../infra/database/drizzle';
```
