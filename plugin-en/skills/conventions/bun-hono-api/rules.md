# Rules — what is FORBIDDEN

These rules exist to keep the architecture consistent. Violations must be fixed in code review.

---

## ❌ 1. Business logic outside the Service

Business logic lives **exclusively** in the Service. Never in repositories or routes.

```ts
// ❌ wrong — logic in the repository
class PostRepository {
  async create(data: NewPost) {
    if (data.title.length < 3) throw new Error('Title too short'); // ← FORBIDDEN
    return db.insert(posts).values(data);
  }
}

// ❌ wrong — logic in the route
postsRouter.post('/', async (c) => {
  const body = c.req.valid('json');
  if (body.title.length < 3) throw new BadRequestError('Title too short'); // ← FORBIDDEN
  // ...
});

// ✅ correct — logic in the service
class CreatePostService {
  async execute(input: CreatePostInput) {
    if (input.title.length < 3) throw new BadRequestError('Title too short');
    return this.postRepository.create(input);
  }
}
```

---

## ❌ 2. A Service with more than one responsibility

Each service does **exactly one thing** and exposes only `execute()`.

```ts
// ❌ wrong — the service creates AND notifies AND updates a counter
class PostService {
  async createPost() { ... }
  async notifyFollowers() { ... }
  async updatePostCount() { ... }
}

// ✅ correct — one service, one operation
class CreatePostService {
  async execute(input: CreatePostInput): Promise<Post> { ... }
}
```

---

## ❌ 3. HTTP input without Zod validation

Every route that receives data (body, query, param) **must** use Hono's `zValidator`.

```ts
// ❌ wrong — no validation
postsRouter.post('/', async (c) => {
  const body = await c.req.json(); // ← no validation, no type
  // ...
});

// ✅ correct — with zValidator
postsRouter.post('/', zValidator('json', createPostSchema), async (c) => {
  const body = c.req.valid('json'); // ← typed and validated
  // ...
});
```

---

## ❌ 4. Generic errors — always use a typed AppError

Never throw `new Error('message')`. Always use the typed errors from `src/modules/shared/errors`.

```ts
// ❌ wrong
throw new Error('Post not found');
throw new Error('User already exists');

// ✅ correct
import { NotFoundError, ConflictError } from '@/modules/shared/errors';

throw new NotFoundError('Post not found');
throw new ConflictError('User already exists');
```

Available errors: `NotFoundError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`, `BadRequestError`.

---

## ❌ 5. A redundant model interface when the Drizzle type already does the job

Do not create TypeScript interfaces that mirror a Drizzle schema 1:1. Use the inferred types exported by the schema itself.

```ts
// ❌ wrong — a redundant interface that duplicates the schema
export interface Post {
  id: string;
  title: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// ✅ correct — the type inferred in the schema file
export type Post    = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
```

Create interfaces in `models/` **only** for composite types that do not match a single table (e.g. the result of a join with nested objects).

---

## ❌ 6. An unnecessary mapper on simple queries

Do not write a mapper for queries that directly return the `$inferSelect` type. Drizzle already maps `snake_case` → `camelCase` automatically through the property name in the schema.

```ts
// ❌ wrong — an unnecessary mapper for a simple query
function toPost(row: Post): Post {
  return {
    id:        row.id,
    title:     row.title,
    userId:    row.userId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async findById(id: string): Promise<Post | null> {
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  return row ? toPost(row) : null; // ← a useless mapper here
}

// ✅ correct — no mapper
async findById(id: string): Promise<Post | null> {
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  return row ?? null;
}
```

A mapper is only needed when the query joins and the result is a composite type different from the schema.

---

## ❌ 7. A database column without explicit snake_case

Drizzle does **not** convert automatically. Always declare the column name explicitly in `snake_case`.

```ts
// ❌ wrong — Drizzle will create a "userId" column in the database
userId: uuid('userId').notNull(),

// ✅ correct — the database column will be "user_id"
userId: uuid('user_id').notNull(),
```

---

## ❌ 8. Imports with deep relative paths

Always use the `@/*` path alias. Using `../../` to leave the current module is forbidden.

```ts
// ❌ wrong
import { db } from '../../../infra/database/drizzle';

// ✅ correct
import { db } from '@/infra/database/drizzle';
```

---

## ❌ 9. A refresh token stored in the database

The refresh token is a JWT — it is not stored in a database. Every validation uses a cryptographic signature.

```ts
// ❌ wrong — saving the refresh token in the database
await db.insert(refreshTokens).values({ token, userId });

// ✅ correct — generate a JWT with JwtService
const refreshToken = await jwtService.signRefreshToken(userId);
```
