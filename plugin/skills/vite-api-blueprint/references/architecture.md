# Arquitetura

## Monorepo e ferramenta de workspace

```
package.json        workspaces: ["apps/*", "packages/*"]; lint, typecheck, test e build em todos
bun.lock            o único lockfile
biome.json          lint + formatação para todos os pacotes
tsconfig.base.json  strict, moduleResolution "bundler", noEmit; cada pacote estende
apps/api  apps/web  packages/shared
```

**Por que workspaces do Bun.** A API roda em Bun, então o Bun já é obrigatório. Usá-lo também
no workspace significa uma instalação, um lockfile, links `workspace:*` e
`bun run --filter '*' <script>` sem uma segunda ferramenta. Turborepo ou Nx passam a valer a
pena a partir de uns cinco pacotes, ou quando o tempo de CI justifica cache remoto; dá para
colocar por cima depois, sem mudar o layout.

**Quando usar pnpm.** A API é NestJS em Node (ou o time não pode rodar Bun em produção):
`pnpm-workspace.yaml` com os mesmos globs, dependências `workspace:*`, `pnpm -r run <script>`.
O resto do blueprint continua igual.

**Pacote compartilhado sem build.** O `packages/shared/package.json` exporta
`./src/index.ts`. Vite, Bun e `tsc` (moduleResolution `bundler`) leem TypeScript direto, então
não existe `dist/` para esquecer de regerar. Se aparecer um consumidor só-Node (NestJS
compilado com `tsc`), adicione um script `build` que gera JS + `.d.ts` e aponte o `exports` para ele.

O que entra no `shared`: schemas Zod dos corpos de requisição e resposta, tipos inferidos, a
lista de códigos de erro, constantes que os dois lados usam (tamanho de página, valores de
enum). O que não entra: linhas do banco, tipos do Drizzle, código React, qualquer coisa com
dependência de runtime além do Zod.

## Regras de dependência

- `apps/web` e `apps/api` importam `@acme/shared`; o `shared` não importa nada dos apps.
- A SPA nunca importa de `apps/api` (nem tipos). Se a SPA precisa de um tipo, ele vai para o `shared`.
- API: `routes → service → repository → db`. Rotas não tocam no Drizzle; repositories não
  conhecem HTTP; services não leem headers nem cookies, recebem `userId`.
- SPA: `routes → pages → features → components`. `components/` nunca importa `features/` nem
  chama a API. Reuso entre features vai para `components/` ou para uma feature nova.
- Imports internos usam `@/` (os dois apps mapeiam para `src/`), nunca `../../..`.

## Fluxo da requisição (API)

```
requestId → log de acesso → secureHeaders → cors → csrf → bodyLimit
  → router (requireUser, rateLimit, validate) → service → repository → Postgres
  ← o service converte as linhas para o tipo compartilhado ← c.json(...)
erro em qualquer ponto → app.onError → { error: { code, message, requestId, details? } }
```

O service converte as linhas para o tipo compartilhado (`toProject`). Esse mapeamento é onde
colunas internas (`ownerId`, `updatedAt`, `passwordHash`) param; o teste de integração usa
`z.strictObject(projectSchema.shape)`, então um campo vazado reprova.

## Modelo de erro

| Situação | Lançado como | Status | `code` |
| -------- | ------------ | ------ | ------ |
| corpo, params ou query inválidos | `validate()` → `AppError` | 422 | `VALIDATION` |
| JSON malformado, Content-Type errado | `HTTPException` do Hono | 400 | `VALIDATION` |
| sem sessão ou sessão expirada | `unauthorized()` | 401 | `UNAUTHORIZED` |
| checagem de CSRF falhou | `HTTPException` do Hono | 403 | `FORBIDDEN` |
| não existe ou não é seu | `notFound()` | 404 | `NOT_FOUND` |
| violação de unicidade, conflito de estado | `conflict()` | 409 | `CONFLICT` |
| rate limit | `rateLimit()` | 429 + `Retry-After` | `RATE_LIMITED` |
| qualquer outra coisa | qualquer `Error` | 500, logado com stack | `INTERNAL` |

Regras: "não é seu" é 404, não 403, para ids não poderem ser sondados. Mensagens podem ser
mostradas ao usuário; `details` é só por campo. O `ApiError` da SPA carrega `status` e o
corpo já validado, então componentes decidem pelo `code`, nunca pelo texto da mensagem.

## Logs

Uma linha JSON por requisição (`requestId`, método, caminho, status, ms) e uma por erro não
tratado (com stack). O `requestId` também vai no corpo do erro e no header `X-Request-Id`,
então um chamado de suporte aponta para uma linha de log. Nunca logue corpos, cookies,
senhas, tokens ou dados pessoais; acrescente campos de propósito. Migre para pino quando
precisar de redação de campos ou de transports para enviar os logs.

## Configuração

Os dois apps validam o env na subida com Zod e caem citando a variável. Os valores `VITE_*` da
SPA são compilados dentro do JavaScript público: URL da API, feature flags e chaves públicas,
nada mais. Segredos ficam só no ambiente da API.
