# NestJS como API

Use NestJS quando o time já conhece, quando a API vai crescer para muitos módulos com donos
diferentes, ou quando você quer DI, guards e interceptors como conceitos do framework. A SPA,
o pacote compartilhado, o modelo de erro, o desenho de auth e o deploy continuam iguais. Os
trechos abaixo foram escritos para este blueprint mas **não compilados** (veja verified-facts.md).

## Equivalências

| Starter com Hono | NestJS |
| ---------------- | ------ |
| `modules/x/routes.ts` | `x.controller.ts` (`@Controller('x')`) |
| `modules/x/service.ts` | `x.service.ts` (`@Injectable()`) |
| `modules/x/repository.ts` | `x.repository.ts` (`@Injectable()`, Drizzle injetado) |
| `validate("json", schema)` | `@Body(new ZodPipe(schema))` |
| `requireUser` | `SessionGuard` + decorator `@CurrentUser()` |
| `app.onError` | um `ExceptionFilter` global que produz o mesmo corpo `{ error: {...} }` |
| `rateLimit()` | `@nestjs/throttler` |
| `lib/openapi.ts` | mantenha o documento montado à mão, ou use os decorators do `@nestjs/swagger` |
| `bun test` + `app.request()` | Jest ou Vitest + `supertest` em `app.getHttpServer()` |
| workspaces do Bun | workspaces do pnpm; gere JS do `packages/shared` se o Nest compilar com `tsc` |

## Peças

```ts
// zod.pipe.ts: o schema compartilhado valida, o erro segue o modelo compartilhado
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
`app.use(helmet())`, `app.enableShutdownHooks()`, o filtro global de exceções e um middleware
que confere o `Origin` em requisições de formulário (o papel do `csrf()` do Hono). O Drizzle é
provido uma vez (`{ provide: DB, useFactory: () => drizzle(postgres(url)) }`) e injetado nos
repositories com `@Inject(DB)`.

As convenções da casa para Nest (DTOs com class-validator, TypeORM ou Prisma) servem num
código só de Nest; neste monorepo, prefira o pipe de Zod para a SPA e a API dividirem um schema só.

## Diferenças no deploy

Imagem Node 24, `pnpm --filter api build` (CLI do Nest ou `tsc`), `node dist/main.js`, mesma
ordem de migrar e depois subir. Hash de senha com o pacote `argon2` no lugar do `Bun.password`.
