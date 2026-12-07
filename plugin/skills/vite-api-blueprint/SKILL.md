---
name: vite-api-blueprint
description: Use ao criar, estruturar, revisar ou migrar uma SPA React de produção (Vite, TypeScript, Tailwind v4) com API separada - monorepo novo do zero, pacote compartilhado de schemas Zod, API Bun + Hono + Drizzle (ou NestJS) em camadas route/service/repository, sessão em cookie ou JWT com refresh, CSRF e CORS, migrations no Postgres, validação de env, modelo de erro, logs, rate limiting, OpenAPI, TanStack Query, Zustand, React Hook Form, Vitest, bun test e Playwright, GitHub Actions, SPA estática em CDN e API em Docker, README e runbook; design system com tokens, modo escuro e atomic design; decisões de arquitetura e ADRs (SPA + API ou full-stack, Hono ou NestJS, REST ou RPC, auth, multi-tenancy, jobs, upload); ou sair do Create React App para o Vite, quebrar componentes gordos em camadas e tipar uma API sem tipos.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: pt-BR
  summary: Construa, desenhe, decida e migre uma SPA Vite + React com API Bun/Hono ou NestJS a partir de um monorepo testado - contrato Zod compartilhado, sessão em cookie, Drizzle, OpenAPI, CI, Docker, tokens de design e ADRs.
  tags:
  - vite
  - react
  - spa
  - typescript
  - bun
  - hono
  - nestjs
  - drizzle
  - postgres
  - zod
  - monorepo
  - tanstack-query
  - zustand
  - tailwind
  - design-system
  - atomic-design
  - vitest
  - playwright
  - github-actions
  - docker
  - openapi
  - adr
  - migracao
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Blueprint de produção para Vite + React + API

Uma skill, quatro modos. Escolha o modo pelo pedido e siga só a seção dele:

| A pessoa quer… | Modo |
| -------------- | ---- |
| começar uma SPA + API, ou levar uma ao nível de produção | [1. Construir](#modo-1-construir) |
| criar ou consertar tokens, componentes, modo escuro, acessibilidade | [2. Design system](#modo-2-design-system) |
| escolher entre opções, ou registrar uma escolha | [3. Decidir](#modo-3-decidir) |
| sair do CRA, desmontar componentes gordos, tipar uma API sem tipos | [4. Migrar](#modo-4-migrar) |

O starter foi executado em 02/12/2026 com **Bun 1.4, Hono 4.13, Drizzle ORM 0.45, Zod 4.6,
Vite 8.4, React 19.3, React Router 8.5, TanStack Query 5, Tailwind 4.3, TypeScript 7 e
Postgres 18**. O que foi rodado, o que foi só lido e o que não foi conferido:
[verified-facts.md](references/verified-facts.md).

## Antes de qualquer modo: leia o projeto

1. Leia o `package.json` da raiz (tem workspaces? qual lockfile?) e o de cada app. Anote as
   versões major instaladas das libs da tabela abaixo.
2. Descubra o estilo da API: Hono, NestJS, Express, ou "a SPA só chama APIs de terceiros".
3. Descubra onde moram hoje os tipos dos payloads: pacote compartilhado, interfaces copiadas,
   ou lugar nenhum.
4. Em projeto existente, as convenções dele valem para o código que você tocar; este
   blueprint é o destino, uma mudança por vez (Modo 4).

Pronto quando você consegue dizer: runtime e gerenciador de pacotes, framework da API, ORM,
mecanismo de auth, onde vive o contrato da API, quais test runners existem.

## A stack e por quê

| Assunto | Escolha | Por quê | Escolha a alternativa quando |
| ------- | ------- | ------- | ---------------------------- |
| Formato | SPA + API separada | a interface fica atrás de login, SEO não importa, a API tem (ou terá) outros clientes | páginas públicas precisam de SEO ou o primeiro paint importa: framework full-stack ([decisões](references/decisions.md#spa--api-ou-full-stack)) |
| Workspace | workspaces do Bun, um `bun.lock` | a API já exige Bun; uma ferramenta instala, roda scripts, testa e empacota | API só em Node (NestJS): workspaces do pnpm, mesmo layout |
| Contrato | `packages/shared`: schemas Zod exportados como fonte TS | um schema dá a validação do formulário, a checagem de entrada da API, o parse da resposta e o OpenAPI | API pública com muitos consumidores: publique também um client gerado do OpenAPI |
| API | Bun + Hono + Drizzle + `postgres` | pequena, tipada, testes rápidos com `app.request()`, SQL legível | time grande que quer módulos, DI e decorators: [NestJS](references/nestjs-alternative.md) |
| Auth | id de sessão opaco em cookie httpOnly, com hash no Postgres | revogável, nada legível por JS, sem dança de refresh | clientes mobile ou de terceiros: JWT curto + refresh rotativo ([api-e-auth](references/api-and-auth.md#jwt-e-refresh-no-lugar)) |
| Dados na SPA | TanStack Query para estado do servidor, Zustand só para estado do cliente | cache, retry e invalidação prontos; stores globais ficam pequenas | - |
| Formulários | React Hook Form + `zodResolver(schemaCompartilhado)` | a mesma regra roda no navegador e na API | - |
| UI | tokens do Tailwind v4 + níveis atômicos | tokens no CSS, claro e escuro numa declaração só | - |
| Qualidade | Biome, `tsc`, `bun test` (API), Vitest (SPA), Playwright | Biome substitui ESLint + Prettier; Vitest reaproveita a config do Vite | - |

## Arquitetura (todos os modos)

```
apps/web/src/
  routes/AppRoutes.tsx       todas as rotas; chunks lazy para páginas logadas
  pages/                     um arquivo por rota, só composição
  features/<x>/api.ts        hooks de query e mutation chamando api(caminho, schemaCompartilhado)
  features/<x>/*.tsx         organismos da feature (formulários, listas)
  components/atoms|molecules|templates/   UI sem domínio
  api/client.ts              wrapper de fetch: credentials, modelo de erro, parse da resposta
  store/                     Zustand, estado só do cliente
apps/api/src/
  modules/<x>/routes.ts      só HTTP: valida → chama o service → status
  modules/<x>/service.ts     regras; recebe userId, converte linhas para o contrato
  modules/<x>/repository.ts  só Drizzle; toda query filtrada por dono ou tenant
  lib/                       errors, validate, rate-limit, logger, openapi
  db/                        schema, client, migrate;  app.ts, env.ts, index.ts
packages/shared/src/         schemas Zod + tipos inferidos + códigos de erro
```

Regra de dependência: `web → shared ← api`; dentro da API, `routes → service → repository → db`.
Nada importa para cima nem entre módulos. Regras completas: [architecture.md](references/architecture.md).

## Modo 1: Construir

Comece de [templates/starter/](templates/starter/), um monorepo completo verificado com lint,
typecheck, 18 testes de unidade e integração num Postgres real, os dois builds de produção,
o migrator empacotado e uma execução de fumaça da API empacotada. Copie, renomeie `@acme/*`
e troque o módulo `projects` pelo domínio real. Todo passo termina numa checagem que você roda.

1. **Base.** Copie `templates/starter/`, `bun install`. Pronto: `bun run lint` e
   `bun run typecheck` saem com 0.
2. **Contrato primeiro.** Para cada recurso, escreva os schemas de entrada e saída em
   `packages/shared/src/`. Pronto: os testes do shared cobrem cada refinamento (trim, min, enum).
3. **Env.** Copie os dois `.env.example`. A API valida `process.env` em `src/env.ts`; a SPA
   valida `import.meta.env` em `src/env.ts`. Pronto: tirar o `DATABASE_URL` faz
   `bun run --cwd apps/api dev` falhar com uma mensagem do Zod citando a variável.
4. **Banco.** Tabelas em `apps/api/src/db/schema.ts` (colunas snake_case, ids uuidv7,
   timestamps com fuso), `db:generate -- --name <x>`, leia o SQL, `db:migrate`.
   Pronto: a migration está commitada e aplica num banco vazio.
5. **Auth.** Mantenha `modules/auth` (cookie de sessão, ids de sessão com hash, senhas em
   Argon2id, login com rate limit) e `features/auth` (`useMe`, `RequireAuth`). CSRF e CORS:
   [api-and-auth.md](references/api-and-auth.md#csrf-e-cors). Pronto: os testes de auth passam,
   inclusive post de formulário de outro site → 403 e o 11º login → 429.
6. **Primeiro módulo.** `routes.ts` → `service.ts` → `repository.ts`, com `requireUser` no
   router e o id do dono em toda query. Pronto: um teste de integração prova que um segundo
   usuário recebe 404 ao ler, alterar e apagar as linhas do primeiro.
7. **Erros e logs.** Falhas esperadas lançam `AppError` (código da lista compartilhada);
   `app.onError` devolve `{ error: { code, message, requestId, details? } }`; uma linha JSON
   de log por requisição. Pronto: uma exceção forçada devolve 500 com um `requestId` que
   aparece no log, e nenhum stack trace chega ao cliente.
8. **OpenAPI.** Acrescente as rotas em `lib/openapi.ts` (os schemas vêm de `z.toJSONSchema`).
   Pronto: `test/openapi.test.ts` passa, então nenhuma rota fica sem documentação.
9. **Feature na SPA.** Os hooks de `features/<x>/api.ts` chamam `api(caminho, schema)`;
   mutations invalidam a query key; formulários usam `zodResolver(schemaCompartilhado)`.
   Guia: [spa.md](references/spa.md). Pronto: os estados de carregando, vazio, erro e sucesso
   renderizam; a suíte do Vitest passa.
10. **Testes.** Unidade (shared, client), integração (API via `app.request()` num Postgres
    real), e2e (Playwright na SPA buildada). [testing-ci-deploy.md](references/testing-ci-deploy.md).
    Pronto: `bun run test` passa; `bun run --cwd apps/web e2e` passa contra um banco migrado.
11. **CI.** Mantenha `.github/workflows/ci.yml` (lint, typecheck, testes num serviço Postgres,
    builds, checagem de divergência de migrations, e2e). Pronto: o workflow passa num pull request.
12. **Deploy.** SPA: `apps/web/dist` numa CDN com fallback de SPA e assets imutáveis. API:
    `apps/api/Dockerfile` (só o bundle, sem root), migrations como passo de release antes do
    tráfego. Pronto: `/health` responde 200 na API publicada e o login funciona pela SPA publicada.
13. **Entrega.** Atualize o `README.md` (rodar, scripts, estrutura) e o runbook dele (deploy,
    saúde, logs, rollback, rotação de segredos, primeiro incidente). Pronto: alguém novo roda o
    app só com o README.

Relate no fim: os comandos que você rodou e os códigos de saída. Passo sem a checagem rodada
é relatado como não feito.

## Modo 2: Design system

Leia [design-system.md](references/design-system.md) e siga os passos: tokens primeiro (papéis
de cor com orçamento 60-30-10, escala tipográfica, espaçamento de 4px, raios, claro e escuro
com `light-dark()`) em `apps/web/src/index.css`, depois atoms → molecules → organisms →
templates → pages, cada nível com seu contrato de acessibilidade. O `index.css`, `atoms/`,
`molecules/` e `templates/AppShell.tsx` do starter são a implementação de referência.

Pronto quando: nenhum componente tem cor crua, tamanho de fonte ou espaçamento arbitrário;
todo atom interativo tem foco visível e alvo de 44px; o checklist no fim do design-system.md
está marcado; existem capturas das telas principais em claro e escuro.

## Modo 3: Decidir

Para perguntas como "Hono ou NestJS?", "a SPA deveria virar Next.js?" ou "como fazemos
multi-tenancy?":

1. Leia a seção correspondente de [decisions.md](references/decisions.md).
2. Anote as forças com números (usuários, tenants, clientes da API, time, prazo).
3. Compare pelo menos duas opções mais "não fazer nada", em custo de construir, operar e desfazer.
4. Recomende uma e diga qual sinal faria você rever a decisão.
5. Registre com [templates/adr-template.md](templates/adr-template.md) como `docs/adr/NNNN-<slug>.md`.

Pronto quando o ADR traz a decisão, as opções rejeitadas com motivo, as consequências e um
gatilho de revisão. Decisões que mudam custo ou tratamento de dados são propostas à pessoa,
não aplicadas em silêncio.

## Modo 4: Migrar

Leia [migration.md](references/migration.md). O formato de toda migração:

1. Linha de base: versões, build verde e testes de caracterização que fixam o comportamento
   atual do que você vai mexer (copie [templates/migration-tracker.md](templates/migration-tracker.md)).
2. Uma tela, um endpoint ou um componente por mudança. Caminho antigo e novo convivem.
3. Depois de cada movimento: os testes de caracterização passam, o app sobe, a linha do
   acompanhamento é marcada. Só então apague o código antigo.
4. Tire chamadas de fetch dos componentes para `features/<x>/api.ts`, e tipos de payload para
   `packages/shared`, sempre atrás de um teste passando.

Pronto quando o acompanhamento não tem linhas abertas, o `react-scripts` (ou o caminho antigo)
sumiu e os testes de caracterização continuam passando.

## Pegadinhas encontradas ao testar este blueprint

| Sintoma | Causa | Correção |
| ------- | ----- | -------- |
| `biome migrate` deixa `"preset": "none"` e o lint passa a não checar nada | o Biome 2.6 substituiu `"recommended": true` | defina `"linter": { "rules": { "preset": "recommended" } }` |
| Biome: "Tailwind-specific syntax is disabled" no `@theme` | padrão do parser de CSS | `"css": { "parser": { "tailwindDirectives": true } }` |
| `'body' is of type 'unknown'` em `await res.json()` nos testes | o `Response.json()` do Bun retorna `unknown` | faça o parse com o schema compartilhado; isso também testa o contrato |
| cadastro devolve 429 em testes que nada têm a ver | o limitador em memória é do módulo e usa o IP como chave | os testes mandam um `x-forwarded-for` aleatório; o teste do limite usa um fixo |
| `light-dark()` some do CSS buildado | o Lightning CSS converte em variáveis `--lightningcss-light/dark` | esperado; as regras de `color-scheme` controlam, e o `data-theme` continua funcionando |
| cookie `__Host-` lança erro em desenvolvimento | o prefixo exige `Secure` | o starter só usa o prefixo com `NODE_ENV=production` |
| falhas do `zValidator` devolvem um corpo que a SPA não entende | o formato 400 padrão da lib | `lib/validate.ts` envolve e lança `AppError("VALIDATION", 422)` |
