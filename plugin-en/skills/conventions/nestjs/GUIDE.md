# NestJS

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

## Philosophy

STRUCTURE: Use TypeScript and Decorators rigorously. Isolate features in Modules.
Prefer Dependency Injection.

## Technologies

TECHNOLOGIES/LIBS:

- ORM: Integrate TypeORM or Prisma for the database.
- Validation: Use class-validator and class-transformer for DTOs.
- Security: Protect routes with @nestjs/passport and @nestjs/jwt.
- Utilities: Use @nestjs/config for .env and @nestjs/swagger for documentation.

## Prohibitions (violation = error)

### 1. TS typing in NestJS (required)

- Type the parameters of Guard methods (e.g. `handleRequest(err: any, user: any, info: any)`).
- **NEVER** use TypeScript interfaces as values in decorators (e.g. `@ApiResponse({ type: User })` -> remove the 'type: User' if User is an interface).
- Use 'import type { Interface }' to avoid decorator errors when isolatedModules is on.
- Create the DTO properties declared exactly as the services need them (e.g. `email`, `password` cannot be missing from RegisterDto).

### 2. JWT and configuration

- The type of `signOptions.expiresIn` causes a conflict. Use a cast: `expiresIn: (config.get('JWT_EXPIRES_IN') || '7d') as any`.
- In the Passport JwtStrategy, `secretOrKey` does not accept undefined. Use a safe fallback: `secretOrKey: config.get('JWT_SECRET') || 'default_secret'`.

### 3. Imports

- Do not forget to import the DTOs in the matching controllers and services.

## Additional resources

- Structure and architecture: [architecture.md](architecture.md)

## Origin

Ported from `scaffold/stacks/nestjs.py` in Veritas v1, where it lived as a string inside Python.
