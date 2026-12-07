# Conventions

## Naming files and folders

| Artifact | Convention | Example |
|---|---|---|
| Module folder | `kebab-case` | `community-members` |
| Model | `<entity>.model.ts` | `post-with-author.model.ts` |
| Repository | `<entity>.repository.ts` | `post.repository.ts` |
| Service | `<verb>-<entity>.service.ts` | `create-post.service.ts` |
| Validator | `<entity>.validator.ts` | `post.validator.ts` |
| Routes | `<feature>.routes.ts` inside `routes/` | `src/modules/posts/routes/posts.routes.ts` |
| Schema Drizzle | `<entity>.ts` (plural) | `posts.ts` |
| Unit test | `<verb>-<entity>.service.test.ts` | `create-post.service.test.ts` |
| Integration test | `<module>.integration.test.ts` | `posts.integration.test.ts` |

## snake_case in the database, camelCase in TypeScript

**Always** use `snake_case` for database columns and `camelCase` for TypeScript interfaces. Drizzle maps between them automatically through the property name in the schema definition.

### Drizzle schema (database)
```ts
// ✅ correct — snake_case for columns, camelCase for properties
export const posts = pgTable('posts', {
  id:        uuid('id').primaryKey().$defaultFn(() => uuidv7()),
  title:     text('title').notNull(),
  userId:    uuid('user_id').notNull(),   // database column: user_id | TypeScript prop: userId
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().$onUpdateFn(() => new Date()).notNull(),
});

// Export the inferred types in the schema file itself
export type Post    = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
```

### Using Drizzle types in the repository
```ts
// ✅ correct — uses the schema's inferred types, no redundant interface
import { posts, type Post, type NewPost } from '@/infra/database/drizzle/schema/posts';

async findById(id: string): Promise<Post | null> { ... }
async create(data: Pick<NewPost, 'title' | 'userId'>): Promise<Post> { ... }
```

### TypeScript model (only for composite types)
```ts
// ✅ correct — a model only when needed (joins, composite shapes)
import type { Post } from '@/infra/database/drizzle/schema/posts';
import type { User } from '@/infra/database/drizzle/schema/users';

export interface PostWithAuthor extends Post {
  author: Pick<User, 'id' | 'username'>;
}
```

### Mapper (inside the repository, only when needed)
```ts
// ✅ correct — a mapper only when a query's result has a shape different from the schema
function toPostWithAuthor(row: { post: Post; user: { id: string; username: string } }): PostWithAuthor {
  return { ...row.post, author: row.user };
}
```

Do not write a mapper for simple queries — Drizzle already returns the right type.

## Folder structure per module

```
src/modules/<feature>/
├── models/             # Only for composite types (joins, special shapes)
│   └── <entity>.model.ts
├── repositories/
│   └── <entity>.repository.ts
├── services/
│   └── <verb>-<entity>.service.ts
├── validators/
│   └── <entity>.validator.ts
└── routes/
    └── <feature>.routes.ts
```

## IDs

Use `uuidv7()` for **every** `id` in every table. Never use `uuid()` (v4) or sequential IDs.

```ts
id: uuid('id').primaryKey().$defaultFn(() => uuidv7()),
```

## Timestamps

Every model persisted in the database must have `createdAt` and `updatedAt`. Use the timestamps helper:

```ts
const timestamps = {
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().$onUpdateFn(() => new Date()).notNull(),
};

export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().$defaultFn(() => uuidv7()),
  // ... other fields
  ...timestamps,
});
```

## Imports

Always use the `@/*` path alias:

```ts
import { db }             from '@/infra/database/drizzle';
import { env }            from '@/infra/env';
import { NotFoundError }  from '@/modules/shared/errors';
import { jwtAuthMiddleware } from '@/infra/http/middlewares/jwt-auth.middleware';
```
