# Testes, CI e deploy

## A pirâmide de testes desta stack

| Camada | Runner | Onde | O que prova |
| ------ | ------ | ---- | ----------- |
| schemas compartilhados | `bun test` | `packages/shared/src/*.test.ts` | cada refinamento (trim, min, enum, padrões) |
| unidades da SPA | Vitest | `apps/web/src/**/*.test.ts` | o client da API, hooks com lógica, funções puras |
| integração da API | `bun test` + Postgres real | `apps/api/test/*.test.ts` | rotas, auth, posse, formato de erro, limites, cobertura do OpenAPI |
| ponta a ponta | Playwright | `apps/web/e2e/*.spec.ts` | as jornadas críticas na SPA buildada + API real |

Os testes da API passam por `app.request(caminho, init)`: sem porta, sem servidor, com a cadeia
inteira de middlewares. O `test/setup.ts` (pré-carregado pelo `bunfig.toml`) migra uma vez e
trunca antes de cada teste. O Bun carrega o `.env.test` ao rodar testes; o arquivo commitado
aponta para um banco local `acme_test` e não tem segredo. A CI sobrescreve o `DATABASE_URL`
com o do serviço.

Regras:

- Valide as respostas com os schemas compartilhados nos testes. Some com os casts de `unknown`
  e transforma divergência de contrato em teste vermelho.
- Todo módulo ganha um teste de posse: um segundo usuário recebe 404 ao ler, alterar e apagar,
  e uma lista vazia.
- Um teste por regra de negócio, com o nome da regra ("e-mail duplicado é 409").
- O teste do client da API substitui o `fetch` (`vi.stubGlobal`); testes de componente valem a
  pena quando o componente tem lógica de ramificação (aí adicione `@testing-library/react` e `jsdom`).
- O e2e cobre jornadas, não cada campo: cadastro → ação principal → logout, e o redirecionamento
  de quem não está logado. Use papéis e labels como localizadores.

## CI (`.github/workflows/ci.yml`)

Serviço Postgres 18 → `bun install --frozen-lockfile` → lint → typecheck → test → build →
checagem de divergência de migrations (`drizzle-kit generate` não pode gerar arquivo novo) →
Playwright (`playwright install --with-deps chromium`, migrate, `bun run e2e`) → relatório como
artefato em caso de falha. Mantenha abaixo de dez minutos; separe o e2e num job próprio quando crescer.

## Deploy: SPA

`apps/web/dist` é estático. Qualquer CDN ou object storage com fallback de SPA serve.

- `index.html`: `Cache-Control: no-cache`. `assets/*` (com hash): `public, max-age=31536000, immutable`.
- Caminhos desconhecidos servem `index.html` com status 200 (rotas do cliente).
- Headers de segurança na CDN: `Content-Security-Policy` (comece com
  `default-src 'self'; connect-src 'self' https://api.<dominio>; img-src 'self' data:;
  style-src 'self'; frame-ancestors 'none'`), `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Onde fica a API: roteie `/api/*` para ela na CDN (mesma origem, sem CORS), ou faça o build com
  `VITE_API_URL=https://api.<dominio>` e defina o `WEB_ORIGIN` da API com a origem da SPA.
- Deploys de preview precisam da origem deles no `WEB_ORIGIN`; prefira a rota `/api` de mesma
  origem para os previews funcionarem sem mexer em CORS.

## Deploy: API

`apps/api/Dockerfile`, buildado a partir da raiz do repositório: o primeiro estágio instala o
workspace e roda `bun build` (um arquivo minificado mais o source map); o segundo copia `dist/`
e `drizzle/` para `oven/bun:1.4-slim` e roda com o usuário `bun`. Sem `node_modules`, sem
código-fonte na imagem.

Ordem em todo release:
1. `bun dist/db/migrate.js` uma vez (comando de release, job ou init container). As migrations
   continuam compatíveis com a versão no ar.
2. Suba a imagem nova; o health check da plataforma chama `GET /health` (que confere o Postgres).
3. No `SIGTERM` o servidor para de aceitar conexões, termina as requisições em andamento e
   fecha o pool.

Rode mais de uma instância só depois de tirar os contadores de rate limit da memória.

## Checklist de observabilidade

- [ ] Logs JSON enviados e pesquisáveis por `requestId`
- [ ] Alerta para taxa de 5xx e para `/health` falhando
- [ ] p95 de latência por rota (do log de acesso ou da plataforma)
- [ ] Rastreamento de erros na SPA (`error` e `unhandledrejection` no window, ou SDK de um fornecedor)
- [ ] Backups do banco com restauração testada
