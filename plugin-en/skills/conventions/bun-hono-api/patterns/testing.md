# Pattern — Tests with Bun Test

Tests are generated **on demand** when the developer asks. Always use native `bun test` — no Jest, no Vitest.

---

## Folder structure

```
tests/
└── <feature>/
    ├── <verb>-<entity>.service.test.ts   # unit
    └── <feature>.integration.test.ts    # integration
```

---

## Unit tests (Services)

They test the service in isolation with a mocked repository. No real database.

```ts
// tests/posts/create-post.service.test.ts
import { describe, it, expect, mock, beforeEach } from 'bun:test';
import { CreatePostService } from '@/modules/posts/services/create-post.service';
import { ConflictError } from '@/modules/shared/errors';

// Repository mock
const mockPostRepository = {
  findByTitle: mock(() => Promise.resolve(null)),
  create:      mock(() => Promise.resolve({
    id:        '01900000-0000-7000-0000-000000000001',
    title:     'My Post',
    content:   'Content here',
    userId:    '01900000-0000-7000-0000-000000000002',
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
};

// Inject the mock by replacing the module
mock.module('@/modules/posts/repositories/post.repository', () => ({
  PostRepository: mock(() => mockPostRepository),
}));

describe('CreatePostService', () => {
  beforeEach(() => {
    mockPostRepository.findByTitle.mockClear();
    mockPostRepository.create.mockClear();
  });

  it('should create a post successfully', async () => {
    const service = new CreatePostService();
    const result = await service.execute({
      title:  'My Post',
      content: 'Content here',
      userId: '01900000-0000-7000-0000-000000000002',
    });

    expect(result.title).toBe('My Post');
    expect(mockPostRepository.create).toHaveBeenCalledTimes(1);
  });

  it('should throw ConflictError if title already exists', async () => {
    mockPostRepository.findByTitle.mockResolvedValueOnce({ id: 'existing' });

    const service = new CreatePostService();
    expect(
      service.execute({ title: 'My Post', content: 'Content', userId: 'user-id' })
    ).rejects.toThrow(ConflictError);
  });
});
```

---

## Integration tests

They test the real flow with a database. They require an isolated test database.

```ts
// tests/posts/posts.integration.test.ts
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'bun:test';
import { app } from '@/infra/http/app';
import { db } from '@/infra/database/drizzle';
import { posts } from '@/infra/database/drizzle/schema/posts';

beforeAll(async () => {
  // Make sure migrations were applied to the test database
});

afterEach(async () => {
  // Clean data between tests
  await db.delete(posts);
});

afterAll(async () => {
  // Close the connection
});

describe('POST /posts', () => {
  it('should create a post and return 201', async () => {
    const response = await app.request('/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer <valid-test-token>',
      },
      body: JSON.stringify({ title: 'Integration Post', content: 'Content' }),
    });

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.title).toBe('Integration Post');
  });

  it('should return 422 when title is missing', async () => {
    const response = await app.request('/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'No title' }),
    });

    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });
});
```

---

## Running the tests

```bash
bun test                          # every test
bun test tests/posts              # one module's tests
bun test --watch                  # watch mode
bun test tests/posts/create-post.service.test.ts  # a specific file
```

---

## Environment variables for tests

Use a separate `.env.test` with a database different from the development one:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/mydb_test
NODE_ENV=test
```
