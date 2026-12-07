# Acme

SPA React (Vite) + API (Bun, Hono, Drizzle, Postgres) num único workspace Bun.

```
apps/web         SPA: rotas, páginas, features, componentes atômicos
apps/api         API: modules/<x>/{routes,service,repository}.ts, lib/, db/
packages/shared  schemas Zod e tipos que os dois apps importam (o contrato da API)
```

## Rodar localmente

Precisa de Bun 1.4+ e Postgres 16+.

```sh
bun install
cp apps/api/.env.example apps/api/.env     # ajuste DATABASE_URL
cp apps/web/.env.example apps/web/.env
createdb acme && createdb acme_test
bun run --cwd apps/api db:migrate
bun run dev                                # web em :5173, API em :3000 (via proxy em /api)
```

| Script | O que faz |
| ------ | --------- |
| `bun run lint` / `format` | Biome: checa / corrige |
| `bun run typecheck` | `tsc --noEmit` em todos os pacotes |
| `bun run test` | shared + API (`bun test`, precisa do `acme_test`) + web (Vitest) |
| `bun run build` | bundle da API em `apps/api/dist`, SPA em `apps/web/dist` |
| `bun run --cwd apps/web e2e` | Playwright contra a SPA buildada e uma API real |
| `bun run --cwd apps/api db:generate -- --name <mudanca>` | nova migration SQL a partir de `db/schema.ts` |

Docs da API: `GET /openapi.json` (OpenAPI 3.1, gerado dos schemas compartilhados).

## Runbook

**Deploy.** CI verde na `main`, então:
1. Gere a imagem da API: `docker build -f apps/api/Dockerfile -t acme-api:<sha> .`
2. Rode as migrations uma vez: `docker run --rm -e DATABASE_URL=... acme-api:<sha> bun dist/db/migrate.js`.
   As migrations precisam ser compatíveis com a versão no ar (expandir, depois contrair).
3. Suba a API (env: `DATABASE_URL`, `WEB_ORIGIN`, `NODE_ENV=production`, `PORT`).
4. Envie `apps/web/dist` para a CDN. `assets/*` com hash recebem `Cache-Control: public, max-age=31536000, immutable`;
   `index.html` recebe `no-cache`. Todo caminho desconhecido serve `index.html` (fallback de SPA).
   Roteie `/api/*` para a API (mesma origem) ou faça o build com `VITE_API_URL=https://api.<seu-dominio>`.

**Saúde.** `GET /health` responde 200 quando a API alcança o Postgres. Aponte o load balancer para ele.

**Logs.** Uma linha JSON por requisição no stdout, com `requestId`; as respostas de erro trazem o
mesmo `requestId`, então o relato de um usuário leva à linha exata do log.

**Rollback.** Suba de novo a imagem anterior e o `dist/` anterior. Nunca reverta uma migration que
apagou dados; corrija para a frente.

**Rotação de segredos.** Troque as credenciais do `DATABASE_URL` na plataforma e reinicie. Para
deslogar todo mundo, `truncate sessions;`.

**Primeiro incidente.** Confira `/health`, depois as linhas de erro (`"level":"error"`) pelo
`requestId`, depois conexões e queries lentas no Postgres.
