# Fatos verificados

Contra o que este blueprint foi conferido, como, e o que não foi conferido. Quando a
documentação ou os tipos do pacote instalado discordarem deste arquivo, vale o pacote.

## Versões com que o starter foi testado (02/12/2026, Windows 11, Postgres 18)

| Pacote | Versão | Como foi conferido |
| ------ | ------ | ------------------ |
| bun | 1.4.5 | install, scripts do workspace, `bun test`, `bun build`, execução do bundle |
| hono | 4.13.23 | 12 testes de integração via `app.request()`; execução de fumaça do servidor empacotado |
| @hono/zod-validator | 0.9.1 | testes de validação 422 |
| drizzle-orm / drizzle-kit | 0.45.4 / 0.31.11 | `drizzle-kit generate` (e "No schema changes" ao repetir), migrator num Postgres 18 vazio |
| postgres (postgres.js) | 4.2.0 | todos os testes da API num cluster Postgres 18 real |
| zod | 4.6.7 | testes do shared, `z.toJSONSchema`, `z.strictObject` |
| uuidv7 | 1.2.1 | ids nos testes |
| typescript | 7.0.2 | `tsc --noEmit` nos três pacotes |
| @biomejs/biome | 2.6.9 | `biome check` no repositório inteiro |
| react / react-dom | 19.3.1 | typecheck e `vite build` |
| react-router | 8.5.3 | typecheck e build (`BrowserRouter`, `Routes`, `lazy`) |
| @tanstack/react-query | 5.108.4 | typecheck e build |
| zustand | 5.1.0 | typecheck e build (`persist`) |
| react-hook-form / @hookform/resolvers | 7.92.0 / 7.0.10 | typecheck com `zodResolver(schemaZod4)` |
| vite / @vitejs/plugin-react | 8.4.1 / 6.3.1 | `vite build` (chunk separado do `ProjectsPage`) |
| tailwindcss / @tailwindcss/vite | 4.3.5 | CSS gerado inspecionado (tokens, conversão do `light-dark()`) |
| vitest | 5.1.2 | 4 testes do client |
| @playwright/test | 1.65.2 | só typecheck, **e2e não executado** |

Comandos rodados no starter, todos com saída 0: `bun install`, `bun run lint`,
`bun run typecheck`, `bun run test` (shared 2, API 12, web 4), `bun run build`,
`bun dist/db/migrate.js`, e então `bun dist/index.js` com `GET /health` → 200 e
`GET /projects` → 401 no formato de erro compartilhado, com uma linha JSON de log por requisição.

## Conferido no código-fonte ou nos tipos instalados

- O `csrf()` do Hono só inspeciona content types de formulário (urlencoded, multipart,
  text/plain) e deixa passar quando a checagem do `Origin` ou a do `Sec-Fetch-Site` passa
  (`hono/dist/middleware/csrf`).
- O helper de cookie do Hono lança erro quando um cookie `__Host-` é definido sem `Secure`
  (`hono/dist/utils/cookie.js`).
- O `Response.json()` do Bun é tipado como `Promise<unknown>` no @types/bun 1.4.5.
- O Bun carrega o `.env.test` durante o `bun test`: os testes da API pegaram o `WEB_ORIGIN` dele.
- O `biome migrate` do Biome 2.6 reescreveu `"recommended": true` como `"preset": "none"` nesta
  config; `"preset": "recommended"` foi confirmado acusando `noExplicitAny` e `noDoubleEquals`.
- O build do Tailwind 4.3 converte `light-dark()` em variáveis `--lightningcss-light/dark` e as
  emite para `:root`, para a media query `prefers-color-scheme: dark` e para os seletores `[data-theme]`.
- A tag `oven/bun:1.4-slim` existe no Docker Hub (HTTP 200 na API do registry).

## Não verificado

- **E2E com Playwright** (`apps/web/e2e`): escrito e com typecheck, não executado (sem instalar
  navegador na máquina de teste). O `vite preview` reaproveitar o `server.proxy` para `/api` vem
  da documentação do Vite, não foi observado.
- **Dockerfile**: não buildado (nenhum daemon Docker usado). O bundle e o migrator que ele
  copia foram gerados e executados fora do Docker.
- **Workflow do GitHub Actions**: não rodado no GitHub. As versões `oven-sh/setup-bun@v2`,
  `actions/checkout@v5` e `upload-artifact@v4` são de memória.
- **Trechos de NestJS** em nestjs-alternative.md: não compilados; `@nestjs/throttler`,
  `@nestjs/swagger` e `argon2` não foram instalados.
- `@hono/zod-openapi` como estilo alternativo de OpenAPI: não instalado nem testado.
- O nome do header `X-Request-Id` é o padrão documentado do `requestId()` do Hono; os testes do
  starter conferem o `requestId` no corpo do erro, não o header.
- Headers de CDN, o ponto de partida de CSP e as regras de cache em testing-ci-deploy.md são
  prática padrão, não testados num provedor específico.
- Nomes de bibliotecas em decisions.md (pg-boss, Graphile Worker, BullMQ, provedores de auth
  hospedados) são indicações, não versões avaliadas.

## Outras versões

- **React Router 6/7**: importe de `react-router-dom` (v6) ou de qualquer um dos pacotes (v7);
  o código com `<Routes>` é o mesmo.
- **Zod 3**: `z.email()`, `z.uuid()`, `z.iso.datetime()` viram `z.string().email()`, `.uuid()`,
  `.datetime()`; `z.toJSONSchema` não existe (use `zod-to-json-schema`).
- **Tailwind 3**: os tokens vão para `theme.extend.colors` no `tailwind.config`, com variáveis
  CSS; não há `@theme`.
- **TypeScript 5.x**: o mesmo `tsconfig.base.json` funciona.
- **Node no lugar do Bun na API**: troque `Bun.serve` por `@hono/node-server`, `Bun.password`
  por `argon2`, `bun test` por Vitest; workspaces do pnpm.
