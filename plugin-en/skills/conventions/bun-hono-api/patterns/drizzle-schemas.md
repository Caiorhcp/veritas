# Pattern — Drizzle Schemas

## Required rules

1. **Always** declare the column name in `snake_case` explicitly
2. **Always** use `uuidv7()` for IDs
3. **Always** include the `timestamps` helper
4. **Always** add an `index` for foreign key columns
5. **Always** declare `relations` when there are relationships
6. **Always** export the inferred types (`$inferSelect`, `$inferInsert`) in the schema file itself
7. Re-export the schema from `schema/index.ts`

---

## Another database: when it is acceptable

**Postgres with `pgTable` is the default**, and it is what you use without thinking.
Every project that goes to production starts this way.

**The exception:** when the person explicitly asks for another database, or the
project is throwaway — idea validation, proof of concept, a flow test. Then
`sqliteTable` from `drizzle-orm/sqlite-core` is acceptable.

**What does not change in the exception.** The seven rules above still apply, all
of them: explicit `snake_case` column names, `uuidv7()` for IDs, the `timestamps`
helper, inferred types exported in the file itself, the re-export from
`schema/index.ts`. What changes is the adapter, not the discipline.

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { uuidv7 } from 'uuidv7';

const timestamps = {
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
};

export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => uuidv7()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  ...timestamps,
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
```

**Never choose on your own.** Without an explicit request and without being
throwaway, it is Postgres. Migrating from SQLite to Postgres later costs more than
starting right.

**Origin:** an architecture decision, born in `validacao-usuario-api`
(2026-09-21). The project used SQLite on request, followed the skill's other nine
rules, and showed that the convention did not cover the case.

---

## Template base

```ts
import { pgTable, uuid, text, boolean, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { uuidv7 } from 'uuidv7';

// Timestamps helper — use it in every table
const timestamps = {
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().$onUpdateFn(() => new Date()).notNull(),
};

export const posts = pgTable(
  'posts',
  {
    id:      uuid('id').primaryKey().$defaultFn(() => uuidv7()),
    title:   text('title').notNull(),
    content: text('content').notNull(),
    userId:  uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    ...timestamps,
  },
  (t) => [
    index('posts_user_idx').on(t.userId), // an index on every FK
  ],
);

export const postsRelations = relations(posts, ({ one }) => ({
  user: one(users, { fields: [posts.userId], references: [users.id] }),
}));

// Export the inferred types here — use them in repositories and services
export type Post    = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
```

---

## Common column types

```ts
// Text
name:        text('name').notNull(),
description: text('description'),              // nullable — no .notNull()

// Number
price:       integer('price').notNull(),
amount:      numeric('amount', { precision: 10, scale: 2 }).notNull(),

// Boolean
isActive:    boolean('is_active').default(true).notNull(),

// Enum
import { pgEnum } from 'drizzle-orm/pg-core';
export const statusEnum = pgEnum('status', ['active', 'inactive', 'pending']);
status: statusEnum('status').default('active').notNull(),

// JSON
metadata: jsonb('metadata'),

// FK
userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
```

---

## Relationships

```ts
// One to many
export const postsRelations = relations(posts, ({ one, many }) => ({
  user:     one(users, { fields: [posts.userId], references: [users.id] }),
  comments: many(comments),
}));

// Many to many (through a pivot table)
export const postTagsRelations = relations(postTags, ({ one }) => ({
  post: one(posts, { fields: [postTags.postId], references: [posts.id] }),
  tag:  one(tags,  { fields: [postTags.tagId],  references: [tags.id] }),
}));
```

---

## Re-exporting from schema/index.ts

```ts
// src/infra/database/drizzle/schema/index.ts
export * from './users';
export * from './posts';
export * from './comments';
// add every new schema here
```

---

## Using Drizzle types in repositories

For simple queries (no join), use the exported types directly — no mapper:

```ts
import { posts, type Post, type NewPost } from '@/infra/database/drizzle/schema/posts';

async findById(id: string): Promise<Post | null> {
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  return row ?? null;
}

async create(data: Pick<NewPost, 'title' | 'content' | 'userId'>): Promise<Post> {
  const [row] = await db.insert(posts).values(data).returning();
  return row;
}
```

---

## A mapper in the Repository — only when needed

Write a mapper **only** when the query returns a shape different from the schema (typically in joins):

```ts
// Composite type for a join — defined in models/
export interface PostWithAuthor extends Post {
  author: { id: string; username: string };
}

// Private mapper co-located in the repository
function toPostWithAuthor(row: {
  post: Post;
  user: { id: string; username: string };
}): PostWithAuthor {
  return { ...row.post, author: row.user };
}

// Query with a join
async findByIdWithAuthor(id: string): Promise<PostWithAuthor | null> {
  const [row] = await db
    .select({ post: posts, user: { id: users.id, username: users.username } })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.id, id));

  return row ? toPostWithAuthor(row) : null;
}
```

Do not create mappers for simple queries — Drizzle already returns the right type through `$inferSelect`.
