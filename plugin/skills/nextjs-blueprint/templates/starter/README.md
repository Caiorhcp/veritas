# Starter

Next.js 16 (App Router, Cache Components) · Better Auth · Postgres + Drizzle · Tailwind v4 · Vitest · Playwright.

## Rodar localmente

```bash
cp .env.example .env          # preencha BETTER_AUTH_SECRET (openssl rand -base64 32) e DATABASE_URL
npm install
npm run db:migrate            # aplica drizzle/*.sql
npm run dev                   # http://localhost:3000
```

## Scripts

| Script | O que faz |
| ------ | --------- |
| `dev` / `build` / `start` | Next.js |
| `lint` | ESLint (o `next build` não roda mais o lint) |
| `typecheck` | `next typegen` (tipos de rota como `LayoutProps`) e depois `tsc --noEmit` |
| `test` | Vitest; testes de service rodam num Postgres em processo (PGlite) com as migrations reais |
| `e2e` | Playwright contra `next start`; precisa do app buildado e do banco migrado |
| `db:generate` | Nova migration a partir de `src/db/schema.ts` (`-- --name <o-quê>`) |
| `db:migrate` | Aplica as migrations pendentes |
| `auth:schema` | Gera de novo `src/db/auth-schema.ts` depois de mudar plugins do Better Auth |

## Estrutura

```
src/app/            só rotas: pages, layouts, route handlers, metadata
src/features/<x>/   schema.ts (Zod) → service.ts (regras) → repository.ts (SQL)
                    actions.ts (Server Actions), components/ (UI da feature)
src/components/     UI compartilhada por nível atômico: atoms/, molecules/, organisms/, templates/
src/lib/            db, auth, session, errors, logger
src/db/             schema Drizzle (auth-schema.ts é gerado)
drizzle/            migrations SQL, commitadas
```

## Runbook

**Deploy.** CI verde na `main` → rodar migrations (`npm run db:migrate`, ou o alvo
`migrator` do Docker) → publicar o app. Migrations precisam ser compatíveis com a versão
que ainda está rodando (adicionar coluna → deploy → backfill → apagar a coluna velha depois).

**Saúde.** `GET /api/health` responde 200 `{"status":"ok"}` quando o app alcança o banco,
503 caso contrário.

**Logs.** Linhas JSON no stdout (pino). Filtre `level>=50` para erros. A página de erro
mostra um `digest`; o mesmo digest aparece no log do servidor.

**Trocar o segredo de auth.** Mudar `BETTER_AUTH_SECRET` desloga todo mundo. Agende,
atualize a variável no host, publique de novo.

**Rollback.** Publique de novo o build anterior. Nunca reverta uma migration que apagou
dados; escreva uma correção para frente.

**Incidente: usuários não conseguem entrar.** Cheque `/api/health` → cheque se
`BETTER_AUTH_URL` bate com a origem pública (os cookies são presos a ela) → cheque o
relógio do host → procure `APIError` nos logs.
