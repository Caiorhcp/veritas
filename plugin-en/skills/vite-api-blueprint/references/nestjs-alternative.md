# NestJS as the API

Use NestJS when the team already knows it, when the API will grow into many modules owned by
different people, or when you want DI, guards and interceptors as framework concepts. The
SPA, the shared package, the error model, auth design and deploy stay the same. These
snippets were written for this blueprint but **not compiled** (see verified-facts.md).

## Mapping

| Hono starter | NestJS |
| ------------ | ------ |
| `modules/x/routes.ts` | `x.controller.ts` (`@Controller('x')`) |
| `modules/x/service.ts` | `x.service.ts` (`@Injectable()`) |
| `modules/x/repository.ts` | `x.repository.ts` (`@Injectable()`, Drizzle injected) |
| `validate("json", schema)` | `@Body(new ZodPipe(schema))` |
| `requireUser` | `SessionGuard` + `@CurrentUser()` decorator |
| `app.onError` | a global `ExceptionFilter` producing the same `{ error: {...} }` body |
| `rateLimit()` | `@nestjs/throttler` |
| `lib/openapi.ts` | keep the hand-built document, or `@nestjs/swagger` decorators |
| `bun test` + `app.request()` | Jest or Vitest + `supertest` on `app.getHttpServer()` |
| Bun workspaces | pnpm workspaces; build `packages/shared` to JS if Nest compiles with `tsc` |

## Pieces

```ts
// zod.pipe.ts: the shared schema validates, the error matches the shared model
@Injectable()
export class ZodPipe<T extends z.ZodType> implements PipeTransform {
  constructor(private readonly schema: T) {}
  transform(value: unknown): z.infer<T> {
    const result = this.schema.safeParse(value);
    if (!result.success) throw new AppException("VALIDATION", 422, "Invalid input", result.error.issues);
    return result.data;
  }
}

// session.guard.ts
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const user = await this.auth.userForToken(req.cookies?.sid ?? "");
    if (!user) throw new AppException("UNAUTHORIZED", 401, "Sign in required");
    req.user = user;
    return true;
  }
}

// projects.controller.ts
@Controller("projects")
@UseGuards(SessionGuard)
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}
  @Post()
  @HttpCode(201)
  create(@CurrentUser() user: User, @Body(new ZodPipe(projectInputSchema)) input: ProjectInput) {
    return this.projects.create(user.id, input);
  }
}
```

Bootstrap: `app.use(cookieParser())`, `app.enableCors({ origin: WEB_ORIGIN, credentials: true })`,
`app.use(helmet())`, `app.enableShutdownHooks()`, the global exception filter, and an
Origin check middleware for form-type requests (the role Hono's `csrf()` plays). Drizzle
is provided once (`{ provide: DB, useFactory: () => drizzle(postgres(url)) }`) and injected
into repositories with `@Inject(DB)`.

House conventions for Nest (class-validator DTOs, TypeORM or Prisma) are fine in a Nest-only
codebase; in this monorepo prefer the Zod pipe so the SPA and API share one schema.

## Deploy differences

Node 24 image, `pnpm --filter api build` (Nest CLI or `tsc`), `node dist/main.js`, same
migrate-then-roll-out order. Password hashing via the `argon2` package instead of
`Bun.password`.
