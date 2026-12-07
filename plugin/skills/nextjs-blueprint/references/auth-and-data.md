# Auth e dados: Better Auth, Drizzle, migrations, autorização

## Conteúdo

- [Por que Better Auth e Drizzle](#por-quê)
- [Ligando a auth (arquivos e ordem)](#ligando-a-auth)
- [Checando a sessão](#checando-a-sessão)
- [Padrões de autorização](#autorização)
- [Fluxo de schema e migrations](#schema-e-migrations)
- [Conexões em produção](#conexões)
- [Usando Prisma no lugar](#usando-prisma-no-lugar)

## Por quê

**Better Auth** guarda usuários, sessões e contas no seu próprio Postgres, pelo mesmo ORM
do resto do app. E-mail/senha vem pronto; provedores OAuth, 2FA, passkeys, organizações e
magic links são plugins. A documentação cobre o `proxy.ts` do Next.js 16 diretamente.
Auth.js continua sendo opção, mas a linha v5 está em beta há muito tempo; um provedor
hospedado (Clerk, WorkOS, Auth0) é a escolha certa quando o cliente precisa de SSO
corporativo ou SCIM no primeiro dia e paga por isso.

**Drizzle** mantém o schema em TypeScript e as migrations como arquivos SQL comuns que
você revisa e commita. Não há etapa de geração de client no `npm install` nem no
`next build`, e ele roda no PGlite, então os testes de service batem em SQL Postgres de
verdade sem Docker.

## Ligando a auth

Pacotes: `better-auth`, `@better-auth/drizzle-adapter`, `drizzle-orm`, `pg`.

| Arquivo | Papel |
| ------- | ----- |
| `src/lib/auth.ts` | `betterAuth({ baseURL, secret, database: drizzleAdapter(db, { provider: "pg" }), emailAndPassword, plugins: [nextCookies()] })` |
| `src/app/api/auth/[...all]/route.ts` | `export const { GET, POST } = toNextJsHandler(auth)` |
| `src/lib/session.ts` | `getSession()` (embrulhado no `cache` do React) e `requireUser()` |
| `src/proxy.ts` | redirect otimista com `getSessionCookie(request)` |
| `src/features/auth/actions.ts` | Server Actions de login, cadastro e logout via `auth.api.*` |
| `src/db/auth-schema.ts` | gerado por `npx auth@latest generate` |

Ordem que funciona num repositório vazio:

1. `src/env.ts`, `src/lib/db.ts`, `src/lib/auth.ts`.
2. `npm run auth:schema` (roda `npx auth@latest generate --config src/lib/auth.ts --output src/db/auth-schema.ts`).
   A CLI carrega sua config, resolve o alias `@/` e lê o `.env`.
3. `src/db/schema.ts` reexporta o schema de auth (`export * from "./auth-schema"`) e
   acrescenta as tabelas do app que referenciam `user.id`.
4. `npm run db:generate -- --name init`, revise o SQL, `npm run db:migrate`.

Observações:

- `nextCookies()` tem que ser o **último** plugin. Sem ele, `auth.api.signInEmail` dentro
  de uma Server Action dá certo, mas nenhum cookie é gravado.
- Chamadas `auth.api.*` lançam `APIError` (de `better-auth/api`) para credencial errada
  ou e-mail já usado; a `message` dele é segura para mostrar.
- `BETTER_AUTH_URL` tem que ser igual à origem pública, senão cookies e callbacks OAuth quebram.
- Depois de adicionar um plugin, gere de novo o schema de auth e crie uma migration.
- Rate limit: o Better Auth tem um limitador embutido, ligado por padrão só em produção.
  O armazenamento padrão é memória, que é por instância; em serverless ou com vários
  containers, configure armazenamento no banco ou secundário (veja a doc de rate limit
  do Better Auth para as opções exatas da sua versão).

## Checando a sessão

- O `proxy.ts` só checa se um cookie de sessão **existe**. É um redirect rápido para quem
  não está logado, não uma checagem de segurança: um cookie forjado passa.
- A checagem de segurança é `requireUser()` em toda página, Server Action e Route Handler
  que lê ou altera dados do usuário. Layouts não rodam de novo na navegação do cliente,
  então uma checagem só no layout não protege as páginas abaixo dele.
- `getSession()` é embrulhado no `cache()` do React, então chamá-lo de uma página e de
  três componentes custa uma consulta por requisição.
- Com Cache Components ligado, tudo que chama `getSession()` lê `headers()`, então
  precisa ficar dentro de `<Suspense>` (veja o `ProjectList` do starter) ou o build falha
  com erro de rota bloqueante.

## Autorização

- **Posse:** toda tabela com dado de usuário tem `owner_id` (ou `tenant_id`), e toda
  função do repository recebe esse valor como primeiro argumento e filtra por ele.
- **Papéis:** guarde o papel na associação, não no usuário (`membership(user_id,
  org_id, role)`), e cheque no service: `assertCan(member, "project:delete")`. O plugin
  de organização do Better Auth traz membros, papéis e convites se você precisar; adote-o
  em vez de construir o seu.
- **Ids vindos do cliente não são confiáveis.** Faça o parse (`z.uuid()`) e busque
  filtrando pelo usuário atual. Responda "não encontrado" para linhas que o usuário não
  pode ver; não revele que elas existem.
- **Multi-tenancy** (por linha, schema por tenant, banco por tenant):
  [decisions.md](decisions.md#multi-tenancy).

## Schema e migrations

Fluxo para toda mudança de schema:

1. Edite `src/db/schema.ts`.
2. `npm run db:generate -- --name add_project_archived` → cria `drizzle/NNNN_*.sql`.
3. **Leia o SQL.** Renomeações aparecem como drop + add quando o drizzle-kit não consegue
   distinguir; responda o prompt dele ou edite o arquivo.
4. `npm run db:migrate` local, rode os testes, commite schema e migration juntos.
5. Em produção, as migrations rodam antes do código novo receber tráfego (etapa de CI ou
   o alvo `migrator` do Docker).

Regras:

- Nunca rode `drizzle-kit push` contra banco compartilhado ou de produção; ele pula o
  histórico de migrations. Num banco local descartável, tudo bem.
- Migrations precisam funcionar com o código que ainda está rodando: expandir (coluna
  anulável, tabela nova) → deploy → backfill → contrair (apagar a coluna velha) numa
  release seguinte.
- Use `timestamp(..., { withTimezone: true })` nas tabelas do app; guarde em UTC.
- Crie índice em toda chave estrangeira usada em filtro (`owner_id`) e em toda coluna de
  `WHERE` ou `ORDER BY` frequente.
- Dinheiro em centavos inteiros (`integer` ou `bigint`), nunca ponto flutuante.

## Conexões

- `drizzle({ connection: env.DATABASE_URL, schema })` com `node-postgres` cria um pool por
  processo de servidor. Num servidor de longa duração (Docker), é só isso.
- Em serverless (Vercel Functions), muitas instâncias abrem um pool cada. Use a string de
  conexão com pooler que o seu provedor Postgres oferece (PgBouncer ou o pooler dele) e
  mantenha o pool pequeno. O Fluid compute da Vercel reaproveita instâncias, o que ajuda.
- Transações: `await db.transaction(async (tx) => { … })`; passe `tx` para as funções do
  repository que precisam compartilhá-la.

## Usando Prisma no lugar

Se o time já roda Prisma, mantenha: as regras de camada não mudam. As funções do
repository chamam `prisma.project.findMany({ where: { ownerId } })` em vez de Drizzle, o
adapter do Better Auth passa a ser o do Prisma, e as migrations são `prisma migrate dev` /
`prisma migrate deploy`. Confira na doc do Prisma a configuração do generator da sua
versão antes de escrever config; ela mudou nas majors recentes.
