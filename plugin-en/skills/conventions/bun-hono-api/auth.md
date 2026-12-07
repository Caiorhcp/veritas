# Auth — JWT Bearer + Refresh Token (stateless)

## Overall flow

```
Login
  → API validates the credentials
  → Generates an access token (JWT, 15 min) + a refresh token (JWT, 7 days)
  → Returns: { accessToken } in the body + refreshToken in an httpOnly cookie

Authenticated request
  → Client sends: Authorization: Bearer <accessToken>
  → JWT middleware validates the token and injects the payload into the context (c.get('user'))

Refresh
  → Client sends: refreshToken in the body OR the cookie
  → API verifies the refresh token's JWT (signature + expiration)
  → Generates a new pair of tokens
  → Returns: { accessToken } + a new refreshToken in an httpOnly cookie

Logout
  → Client discards both tokens
  → No database operation — the tokens expire naturally
```

The refresh token is a JWT — it is not stored in the database. Every validation is
done by cryptographic signature.

---

## Access Token

- Type: JWT signed with `JWT_SECRET`
- Expiration: 15 minutes
- Sent by the client: header `Authorization: Bearer <token>`
- Payload:

```ts
interface AccessTokenPayload {
  sub: string;   // userId
  type: 'access';
  iat: number;
  exp: number;
}
```

---

## Refresh Token

- Type: JWT signed with `JWT_REFRESH_SECRET` (a secret separate from the access one)
- Expiration: 7 days
- Sent by the client: httpOnly cookie `refreshToken` **or** the `refreshToken` field in the body
- Payload:

```ts
interface RefreshTokenPayload {
  sub: string;   // userId
  type: 'refresh';
  iat: number;
  exp: number;
}
```

The `type` field tells the two tokens apart — an access token cannot be used as a
refresh token and vice versa.

---

## JwtService

Every sign/verify operation goes through the `JwtService` in
`src/infra/lib/jwt/jwt.service.ts`.

```ts
const jwtService = new JwtService();

// login / refresh
const accessToken  = await jwtService.signAccessToken(userId);
const refreshToken = await jwtService.signRefreshToken(userId);

// auth middleware
const payload = await jwtService.verifyAccessToken(token);

// refresh endpoint
const payload = await jwtService.verifyRefreshToken(token);
if (payload.type !== 'refresh') throw new UnauthorizedError('Invalid token type');
```

---

## JWT middleware

The auth middleware lives in `src/infra/http/middlewares/jwt-auth.middleware.ts`
and is imported directly in the routes that need authentication.

```ts
// Protected route — imports the middleware directly
import { jwtAuthMiddleware } from '@/infra/http/middlewares/jwt-auth.middleware';

router.get('/', jwtAuthMiddleware, async (c) => {
  const user = c.get('user'); // AccessTokenPayload
  // ...
});

// Public route — no middleware
router.post('/login', zValidator('json', loginSchema), async (c) => {
  // ...
});
```

---

## Registering the auth routes

In `src/infra/http/routes/index.ts`, the auth routes are registered without
middleware (login/refresh are public):

```ts
import { authRouter } from '@/modules/auth/routes/auth.routes';
import { postsRouter } from '@/modules/posts/routes/posts.routes';

app.route('/auth',  authRouter);
app.route('/posts', postsRouter);
```

---

## Auth module — expected structure

```
src/modules/auth/
├── services/
│   ├── login.service.ts
│   ├── refresh-token.service.ts
│   └── logout.service.ts
├── validators/
│   └── auth.validator.ts
└── routes/
    └── auth.routes.ts
```

There is no repository in the auth module — no token data is persisted in the
database.
