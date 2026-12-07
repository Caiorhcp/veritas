# Pattern — Error Handling

## Available typed errors

All errors live in `src/modules/shared/errors`. Always import through the index:

```ts
import {
  NotFoundError,
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  BadRequestError,
} from '@/modules/shared/errors';
```

| Class | HTTP status | When to use |
|---|---|---|
| `NotFoundError` | 404 | Resource not found |
| `ConflictError` | 409 | Uniqueness violation, conflicting state |
| `UnauthorizedError` | 401 | Not authenticated |
| `ForbiddenError` | 403 | Authenticated but without permission |
| `BadRequestError` | 400 | Invalid input that passed Zod but failed the business rule |

## Creating a new typed error

If you need a new error, create it in `src/modules/shared/errors/` and export it from `index.ts`:

```ts
// src/modules/shared/errors/payment-required.error.ts
import { AppError, AppErrorCode } from './app-error';

export class PaymentRequiredError extends AppError {
  constructor(message: string) {
    super(message, AppErrorCode.FORBIDDEN, 402);
  }
}
```

## Where to throw errors

Only in **Services**. Never in repositories or routes.

```ts
// ✅ correct — the error is thrown in the service
export class GetPostService {
  async execute(id: string): Promise<Post> {
    const post = await postRepository.findById(id);
    if (!post) throw new NotFoundError('Post not found');
    return post;
  }
}
```

## What happens to the error

The global error handler in `src/infra/http/middlewares/error-handler.middleware.ts` catches everything and answers:

```json
// AppError
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Post not found"
  }
}

// ZodError (HTTP validation — 422)
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "title", "message": "String must contain at least 3 character(s)" }
    ]
  }
}
```

Controllers **never** write error responses by hand.
