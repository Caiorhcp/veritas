---
name: nextjs-blueprint
description: Use ao criar, estruturar, revisar ou migrar um app Next.js App Router de produção - projeto novo do zero, camadas de pastas, autenticação (Better Auth), Postgres com Drizzle e migrations, validação com Zod, Server Actions ou Route Handlers, cache e revalidação com Cache Components, validação de env, headers de segurança, metadata de SEO, i18n, Vitest e Playwright, CI no GitHub Actions, deploy na Vercel ou com Docker, README e runbook; design system com tokens, Tailwind v4, modo escuro e atomic design; decisões de arquitetura e ADRs (renderização, multi-tenancy, jobs, cron, upload, monólito ou API separada); ou sair do Pages Router para o App Router e organizar um código bagunçado.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: pt-BR
  summary: Construa, desenhe, decida e migre apps Next.js de produção com um blueprint testado - features em camadas, Better Auth, Drizzle, Cache Components, CI, Docker, tokens de design e ADRs.
  tags:
  - nextjs
  - app-router
  - react
  - typescript
  - better-auth
  - drizzle
  - postgres
  - zod
  - tailwind
  - design-system
  - atomic-design
  - vitest
  - playwright
  - github-actions
  - docker
  - vercel
  - adr
  - migracao
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Blueprint de produção para Next.js

Uma skill, quatro modos. Escolha o modo pelo pedido e siga só a seção dele:

| A pessoa quer… | Modo |
| -------------- | ---- |
| começar um app novo, ou levar um app ao nível de produção | [1. Construir](#modo-1-construir) |
| criar ou corrigir tokens, componentes, modo escuro, acessibilidade | [2. Design system](#modo-2-design-system) |
| escolher entre opções, ou registrar uma escolha | [3. Decidir](#modo-3-decidir) |
| sair do Pages Router, ou organizar um código bagunçado | [4. Migrar](#modo-4-migrar) |

Toda afirmação sobre APIs aqui foi conferida na documentação oficial em 2026-11-30 para
**Next.js 16.4**, Better Auth 1.7, Drizzle ORM 0.45, Zod 4, Tailwind 4.3, Vitest 5 e
Playwright 1.65. Fontes e os poucos pontos não verificados: [verified-facts.md](references/verified-facts.md).

## Antes de qualquer modo: leia o projeto

1. Leia `package.json` e `node_modules/next/package.json`. Anote as versões major instaladas.
2. Se o Next.js não for 16.x, leia as notas de versão em
   [verified-facts.md](references/verified-facts.md#outras-versões) antes de escrever código.
   A documentação da versão instalada vem em `node_modules/next/dist/docs/`;
   ela vence esta skill quando as duas discordam.
3. Leia `next.config.*`. Se `cacheComponents` está ligado ou não muda todas as regras de cache.
4. Em projeto existente, as convenções dele valem para o código que você mexer; este
   blueprint é o alvo para onde você caminha, uma mudança por vez (Modo 4).

Pronto quando você souber dizer: major do Next, roteador (app/pages/ambos), `cacheComponents`
ligado/desligado, ORM, biblioteca de auth, test runners presentes.

## A stack e o porquê

| Assunto | Escolha | Por quê | Escolha a alternativa quando |
| ------- | ------- | ------- | ---------------------------- |
| Framework | Next.js 16, App Router, `src/` | Server Components e Server Actions eliminam quase toda a cola de API | o app é uma SPA pura atrás de login com API separada ([decisões](references/decisions.md#quando-o-nextjs-serve)) |
| Auth | Better Auth + adapter do Drizzle | roda no seu app e no seu banco, e-mail/senha mais plugins OAuth, suporte documentado ao `proxy.ts` do Next 16 | você precisa de SSO corporativo hoje: um provedor hospedado |
| Banco | Postgres + Drizzle ORM, migrations SQL commitadas | schema em TypeScript, SQL legível, sem etapa de geração no build, testes em Postgres em processo (PGlite) | o time já usa Prisma bem: mantenha, as camadas são as mesmas |
| Validação | Zod 4 em toda fronteira | um schema dá o tipo e a checagem em runtime | — |
| UI | tokens no Tailwind v4 + níveis atômicos | tokens moram no CSS, componentes ficam simples | — |
| Testes | Vitest (unidade + service no PGlite), Playwright (e2e) | rápido, sem Docker para testes de unidade | — |

## Arquitetura (todos os modos)

```
src/
  app/                    só rotas: page, layout, route.ts, arquivos de metadata
  features/<feature>/
    schema.ts             schemas Zod de entrada e tipos (o contrato da fronteira)
    service.ts            regras de negócio; recebe userId, nunca lê headers
    repository.ts         só queries Drizzle; toda query filtrada por dono/tenant
    actions.ts            adaptadores "use server": requireUser → service → revalidate
    components/           UI da feature (organismos), feita com atoms/molecules compartilhados
  components/atoms|molecules|organisms|templates/   UI compartilhada, sem domínio
  lib/                    db, auth, session, errors, logger
  db/schema.ts            tabelas do app (+ auth-schema.ts gerado)
  env.ts                  env do servidor validado com Zod
  proxy.ts                só redirects otimistas
```

A regra de dependência: `app → features/actions → service → repository → db`. Imports
apontam para baixo, nunca para cima nem de lado entre features (compartilhe via `lib/` ou
uma feature nova). Regras completas, Server Actions ou Route Handlers, erros e logs:
[architecture.md](references/architecture.md).

## Modo 1: Construir

Comece por [templates/starter/](templates/starter/), um projeto completo verificado com
lint, typecheck, testes de unidade, `next build`, migrations e dois testes Playwright.
Copie, renomeie e troque a feature `projects` pelo domínio real. Cada passo termina numa
checagem que você roda, não numa impressão.

1. **Base.** Copie `templates/starter/` (ou rode `npx create-next-app@latest` e acrescente
   os arquivos do starter). Rode `npm install`.
   Pronto: `npm run lint` e `npm run typecheck` saem com 0.
2. **Env.** Copie `.env.example` para `.env`; toda variável que o servidor lê está em
   `src/env.ts`. Pronto: remover uma variável obrigatória faz `npm run dev` falhar com uma
   mensagem do Zod que a nomeia.
3. **Banco.** Modele as tabelas em `src/db/schema.ts`, `npm run db:generate -- --name <x>`,
   leia o SQL, `npm run db:migrate`. Detalhes: [auth-and-data.md](references/auth-and-data.md).
   Pronto: o arquivo de migration está commitado e aplica num banco vazio.
4. **Auth.** Mantenha `src/lib/auth.ts`, `src/lib/session.ts`, `src/proxy.ts`, a rota
   `/api/auth/[...all]` e `features/auth`. Depois de adicionar um plugin do Better Auth,
   rode `npm run auth:schema` e depois `db:generate`. Pronto: cadastro, login e logout
   funcionam, e uma requisição sem login a uma página protegida redireciona para `/sign-in`.
5. **Primeira feature.** Para cada substantivo do domínio, crie `features/<x>/` com os
   cinco arquivos. Toda página, action e rota que toca dados do usuário chama
   `requireUser()` e passa `user.id` adiante; toda query do repository filtra por ele.
   Pronto: o teste do service prova que um segundo usuário não lê, altera nem apaga as
   linhas do primeiro.
6. **Renderização e cache.** Aplique [caching-and-rendering.md](references/caching-and-rendering.md):
   leituras por usuário fazem streaming atrás de `<Suspense>`; leituras compartilhadas
   ganham `"use cache"` + `cacheLife` + `cacheTag`; mutações chamam
   `updateTag`/`revalidateTag`/`revalidatePath`. Pronto: `npm run build` passa sem erro
   de rota bloqueante, e a tabela de rotas mostra os símbolos ○ / ◐ / ƒ esperados.
7. **Erros e logs.** Falhas esperadas são `AppError` ou `ZodError` e voltam como
   `ActionResult`; todo o resto é lançado até o `error.tsx` e registrado pelo pino.
   Pronto: uma exceção forçada mostra a página de erro com um digest e uma linha de log JSON.
8. **Base de segurança.** Headers no `next.config.ts`, `server-only` nos módulos de
   servidor, auth checada dentro de toda action. Checklist:
   [security-and-seo.md](references/security-and-seo.md#checklist-de-segurança).
   Pronto: toda linha do checklist está marcada ou tem um motivo escrito.
9. **SEO.** `metadata` raiz com `metadataBase` e template de título, `metadata` ou
   `generateMetadata` por página, `robots.ts`, `sitemap.ts`, páginas privadas com
   `noindex`. i18n só quando pedirem ([security-and-seo.md](references/security-and-seo.md#i18n)).
   Pronto: o código-fonte de uma página pública mostra title, description, canonical e
   tags Open Graph.
10. **Testes.** Um teste de service por regra (Vitest + PGlite), um e2e por jornada
    crítica. [testing-ci-deploy.md](references/testing-ci-deploy.md). Pronto: `npm test`
    passa, e `npm run e2e` passa depois de `npm run db:migrate` e `npm run build` num
    Postgres real.
11. **CI.** Mantenha `.github/workflows/ci.yml` (lint, typecheck, test, migrate, build, e2e
    com um serviço Postgres). Pronto: o workflow passa num pull request.
12. **Deploy.** Vercel, ou o `Dockerfile` (saída standalone, usuário não-root, alvo
    `migrator` separado). As migrations rodam antes da versão nova receber tráfego.
    Pronto: `/api/health` responde 200 na URL publicada.
13. **Entrega.** Atualize o `README.md` (como rodar, scripts, estrutura) e o runbook dele
    (deploy, saúde, logs, rollback, rotação de segredo, primeiro incidente). Pronto:
    alguém novo consegue rodar o app só com o README.

Relate no fim: os comandos que você rodou e os códigos de saída. Passo sem a checagem
rodada é relatado como não feito.

## Modo 2: Design system

Leia [design-system.md](references/design-system.md) e siga os passos: tokens primeiro
(papéis de cor com orçamento 60-30-10, escala tipográfica, grade de espaçamento de 4px,
raios, sombras, claro e escuro) no `globals.css`, depois atoms → molecules → organisms →
templates → pages, cada um com seu contrato de acessibilidade. O `globals.css`, `atoms/`
e `molecules/` do starter são a implementação de referência.

Pronto quando: nenhum componente tem cor, tamanho de fonte ou espaçamento arbitrário
crus; todo atom interativo tem foco visível e área de toque de 44px; o checklist no fim
do design-system.md está marcado; existem capturas das páginas principais em claro e escuro.

## Modo 3: Decidir

Para uma pergunta como "devemos separar a API?" ou "como fazemos multi-tenancy?":

1. Leia a seção correspondente de [decisions.md](references/decisions.md).
2. Anote as forças com números (usuários, tenants, volume de dados, time, prazo).
3. Compare pelo menos duas opções mais "não fazer nada" em custo de construir, operar e desfazer.
4. Recomende uma, e diga que sinal faria você revisitar a decisão.
5. Registre com [templates/adr-template.md](templates/adr-template.md) como
   `docs/adr/NNNN-<slug>.md`.

Pronto quando o ADR nomeia a decisão, as opções rejeitadas com motivos, as consequências
e um gatilho de revisão. Decisões que mudam custo ou tratamento de dados são propostas à
pessoa, não aplicadas em silêncio.

## Modo 4: Migrar

Leia [migration.md](references/migration.md). O formato de toda migração:

1. Linha de base: versões, build verde e testes de caracterização que fixam o
   comportamento atual das rotas que você vai mexer (copie
   [templates/migration-tracker.md](templates/migration-tracker.md)).
2. Mova uma rota ou um endpoint por mudança. Os dois roteadores rodam lado a lado.
3. Depois de cada movimento: os testes de caracterização passam, o app sobe, a linha do
   tracker é marcada. Aí apague o arquivo antigo.
4. Tire lógica de páginas e handlers de API para `features/<x>/service.ts` só com um
   teste passando cobrindo.

Pronto quando o tracker não tem linhas abertas, `pages/` sumiu (ou ficou de propósito,
por escrito) e os testes de caracterização continuam passando.

## Armadilhas encontradas testando este blueprint

| Sintoma | Causa | Correção |
| ------- | ----- | -------- |
| `Cannot find name 'LayoutProps'` no `tsc` | os tipos de rota são gerados | rode `next typegen` antes do `tsc` (o `typecheck` do starter faz isso) |
| `npm install` dá ERESOLVE em `@types/node` com Vitest 5 | o create-next-app fixa `@types/node@^20`; o Vitest 5 quer ≥22 | `npm i -D @types/node@^24` |
| erro de rota bloqueante no build | `cookies()`, `headers()` ou leitura de banco sem cache fora de `<Suspense>` com Cache Components | faça streaming atrás de `<Suspense>` ou ponha em cache ([cache](references/caching-and-rendering.md)) |
| `/api/health` sempre devolve a resposta do build | Route Handlers GET são pré-renderizados com Cache Components | `await connection()` primeiro |
| `.env.example` não foi commitado | o `.gitignore` do scaffold tem `.env*` | acrescente `!.env.example` |
| a classe `aria-invalid:` não faz efeito | não é variante nativa do Tailwind | `aria-[invalid=true]:` |
| `import "server-only"` quebra o Vitest | o pacote lança erro fora de um bundle de servidor | faça alias para um módulo vazio no `vitest.config.mts` |
| logout numa Server Action deixa o cookie | Server Actions precisam da API de cookies do Next | `nextCookies()` como último plugin do Better Auth |

> No repositório, a pasta `templates/starter/src/app/api/auth/catch-all/` representa `[...all]`: o Claude recusa colchetes em caminhos de skill. Ao copiar o template para o projeto, renomeie `catch-all` para `[...all]`.
