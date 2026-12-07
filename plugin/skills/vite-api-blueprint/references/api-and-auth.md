# API, auth e dados

## Um módulo, de ponta a ponta

```
modules/<x>/routes.ts      new Hono<AuthEnv>().use(requireUser).get(...).post(validate("json", s), ...)
modules/<x>/service.ts     export async function create(ownerId, input): Promise<TipoCompartilhado>
modules/<x>/repository.ts  export async function insert(ownerId, input) { db.insert(...).returning() }
app.ts                     .route("/<x>", xRoutes)
lib/openapi.ts             acrescente os paths; test/openapi.test.ts cobra isso
test/<x>.test.ts           via app.request(); um teste por regra, um de posse
```

Mantenha o encadeamento (`new Hono().get().post()`) nos arquivos de rota: ele preserva os
tipos das rotas caso você adote depois o client RPC do Hono ([decisões](decisions.md#rest-ou-rpc)).

## Validação

`lib/validate.ts` envolve o `@hono/zod-validator` para que uma falha lance
`AppError("VALIDATION", 422, ..., [{ path, message }])`. Valide os alvos `json`, `param` e
`query`; leia-os só por `c.req.valid(alvo)`. Ids nos params são `z.uuid()`, então um id
malformado vira 422, nunca um erro de cast do Postgres.

## Auth: sessão em cookie (o padrão)

- Cadastro e login geram 32 bytes aleatórios (base64url) → cookie; o banco guarda só
  `sha256(token)` com `user_id` e `expires_at`. Uma tabela vazada não rende sessão utilizável.
- Cookie: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` e prefixo `__Host-` em produção (sem
  `Domain`, então um subdomínio vizinho não consegue sobrescrever).
- Senhas: `Bun.password.hash` (Argon2id por padrão). E-mails desconhecidos são verificados
  contra um hash de mentira, para o tempo de resposta não revelar quais e-mails existem.
- Logout apaga a linha: a revogação é imediata. "Sair de todos os dispositivos" é
  `delete from sessions where user_id = $1`.
- `requireUser` lê o cookie, busca o hash com `expires_at > now()` e preenche `c.var.user`.
  Linhas expiradas: um `delete from sessions where expires_at < now()` diário.
- Amplie quando precisar: expiração deslizante (renove `expires_at` quando faltar menos da
  metade), verificação de e-mail e redefinição de senha (mesmo padrão de token com hash, TTL
  curto, uso único), OAuth (uma lib como Arctic, ou um provedor hospedado) criando a mesma sessão.

### JWT e refresh no lugar

Escolha quando clientes que não são navegador (mobile, CLI, parceiros) chamam a API, ou quando
a API precisa verificar identidade sem consultar o banco. Formato: JWT de acesso de 5 a 15
minutos guardado em memória (não em `localStorage`) e enviado como `Authorization: Bearer`;
refresh token em cookie httpOnly restrito a `/auth/refresh`, trocado a cada uso, com detecção
de reuso (um id de família; um refresh reutilizado revoga a família). Revogar exige lista de
bloqueio ou TTLs curtos, e esse é o preço. Para uma SPA só de navegador, sessão em cookie é
mais simples e mais segura.

## CSRF e CORS

As defesas, todas no starter:

1. `SameSite=Lax`: o navegador não manda o cookie em POST, PUT, PATCH, DELETE ou fetch vindos
   de outro site.
2. Corpos só em JSON: uma requisição `application/json` de outra origem exige preflight de
   CORS, que `cors({ origin: WEB_ORIGIN, credentials: true })` recusa para qualquer outra origem.
3. `csrf({ origin: WEB_ORIGIN })`: o Hono rejeita requisições de formulário (urlencoded,
   multipart, text/plain) a menos que o `Origin` ou o `Sec-Fetch-Site` passe; são justamente
   as requisições que um formulário HTML comum consegue mandar de outro site.

"Mesmo site" quer dizer mesmo domínio registrável: `app.exemplo.com` e `api.exemplo.com` são
o mesmo site, então Lax funciona. Se SPA e API estiverem em domínios sem relação, sirva a API
na origem da SPA (`/api/*` roteado pela CDN), o que também elimina o CORS; não passe para
`SameSite=None` sem adicionar um token de CSRF.

## Rate limiting

`rateLimit({ limit, windowMs })` é uma janela fixa por IP do cliente. Aplique em login,
cadastro, redefinição de senha e em qualquer endpoint caro ou enumerável. O IP vem da entrada
mais à direita do `X-Forwarded-For`, o que está certo atrás de exatamente um proxy. Com mais de
uma instância da API, leve os contadores para Redis (ou Postgres) para o limite ser global.

## OpenAPI

`lib/openapi.ts` monta à mão um documento OpenAPI 3.1 a partir dos schemas compartilhados com
`z.toJSONSchema(schema, { io })` (`input` para corpos de requisição, `output` para respostas).
A tabela de rotas continua Hono puro; o teste compara `app.routes` com os paths documentados.
Se preferir definir na rota, o `@hono/zod-openapi` gera o documento a partir de `createRoute()`,
ao custo de outro estilo de roteamento (não verificado aqui).

## Banco e migrations

- Colunas snake_case por nome explícito, ids `uuid` preenchidos com `uuidv7()` (ordenados no
  tempo, bons para índice), `timestamp with time zone`, chaves estrangeiras com `onDelete`.
- Indexe toda chave estrangeira usada em filtro (`owner_id`, `user_id`).
- `db:generate -- --name <mudanca>` escreve o SQL; leia antes de commitar. A CI gera de novo e
  falha se houver diferença, então schema e migrations não divergem.
- Produção aplica migrations com o `dist/db/migrate.js` empacotado, como passo de release.
- Mudanças que quebram vão em expandir → migrar → contrair, em deploys separados ([migration.md](migration.md#migrations-de-schema)).
- Escritas em vários passos usam `db.transaction(async (tx) => ...)`, passando `tx` para as
  funções de repository que precisarem.

## Tenancy e posse

Toda função de repository recebe o id do dono (ou do tenant) como primeiro argumento e o coloca
no `where`. Quando surgirem organizações, o id vira o `orgId` da membership ativa na sessão, e
o teste de posse vira um teste entre tenants ([decisões](decisions.md#multi-tenancy)).
