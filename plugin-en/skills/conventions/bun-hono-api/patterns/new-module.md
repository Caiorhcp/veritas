# Pattern — Creating a new module

Always follow this order. Do not skip steps.

---

## 1. Schema Drizzle (`src/infra/database/drizzle/schema/<entity>.ts`)

See `patterns/drizzle-schemas.md` for details. After creating it, **export the inferred types** in the same file and re-export them from `schema/index.ts`:

```ts
export const posts = pgTable('posts', { ... });

export type Post    = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
```

Then run:

```bash
bun run db:generate
bun run db:migrate
```

---

## 2. Model (`src/modules/<feature>/models/<entity>.model.ts`) — only if needed

Create it only if the module needs a composite type that does not exist in the schema (e.g. a join with data from another table):

```ts
import type { Post } from '@/infra/database/drizzle/schema/posts';
import type { User } from '@/infra/database/drizzle/schema/users';

export interface PostWithAuthor extends Post {
  author: Pick<User, 'id' | 'username'>;
}
```

For simple types, import straight from the schema — do not create a redundant interface.

---

## 3. Repository (`src/modules/<feature>/repositories/<entity>.repository.ts`)

- One class per entity
- Use Drizzle's inferred types (`$inferSelect`, `$inferInsert`) for parameters and return values
- A private co-located mapper only when the query joins and returns a composite shape
- Never applies a business rule

```ts
import { eq } from 'drizzle-orm';
import { db } from '@/infra/database/drizzle';
import { posts, type Post, type NewPost } from '@/infra/database/drizzle/schema/posts';

export class PostRepository {
  async findById(id: string): Promise<Post | null> {
    const [row] = await db.select().from(posts).where(eq(posts.id, id));
    return row ?? null;
  }

  async create(data: Pick<NewPost, 'title' | 'content' | 'userId'>): Promise<Post> {
    const [row] = await db.insert(posts).values(data).returning();
    return row;
  }
}
```

---

## 4. Services (`src/modules/<feature>/services/<verb>-<entity>.service.ts`)

One file per operation. Instantiate the repository at module scope (outside the class).

```ts
import { NotFoundError } from '@/modules/shared/errors';
import { PostRepository } from '../repositories/post.repository';
import type { Post } from '@/infra/database/drizzle/schema/posts';

const postRepository = new PostRepository();

export class GetPostService {
  async execute(id: string): Promise<Post> {
    const post = await postRepository.findById(id);
    if (!post) throw new NotFoundError('Post not found');
    return post;
  }
}
```

---

## 5. Validators (`src/modules/<feature>/validators/<entity>.validator.ts`)

One Zod schema per HTTP input shape. Export the inferred types alongside.

```ts
import { z } from 'zod';

export const createPostSchema = z.object({
  title:   z.string().min(3).max(255),
  content: z.string().min(1),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export const listPostsQuerySchema = z.object({
  page:  z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;
```

---

## 6. Routes (`src/modules/<feature>/routes/<feature>.routes.ts`)

Export a named Hono router. Import middlewares directly — no factory function.

```ts
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { jwtAuthMiddleware }          from '@/infra/http/middlewares/jwt-auth.middleware';
import { createPostSchema, listPostsQuerySchema } from '../validators/post.validator';
import { CreatePostService } from '../services/create-post.service';
import { GetPostService }    from '../services/get-post.service';
import { ListPostsService }  from '../services/list-posts.service';
import { DeletePostService } from '../services/delete-post.service';

const createPostService = new CreatePostService();
const getPostService    = new GetPostService();
const listPostsService  = new ListPostsService();
const deletePostService = new DeletePostService();

export const postsRouter = new Hono();

postsRouter.get('/', zValidator('query', listPostsQuerySchema), async (c) => {
  const query = c.req.valid('query');
  const result = await listPostsService.execute(query);
  return c.json(result);
});

postsRouter.get('/:id', async (c) => {
  const id = c.req.param('id');
  const post = await getPostService.execute(id);
  return c.json(post);
});

postsRouter.post('/', jwtAuthMiddleware, zValidator('json', createPostSchema), async (c) => {
  const body = c.req.valid('json');
  const user = c.get('user');
  const post = await createPostService.execute({ ...body, userId: user.sub });
  return c.json(post, 201);
});

postsRouter.delete('/:id', jwtAuthMiddleware, async (c) => {
  const id = c.req.param('id');
  await deletePostService.execute(id);
  return c.body(null, 204);
});
```

---

## 7. Register the route (`src/infra/http/routes/index.ts`)

```ts
import { postsRouter } from '@/modules/posts/routes/posts.routes';

export const registerRoutes = (app: Hono) => {
  app.route('/posts', postsRouter);
};
```
