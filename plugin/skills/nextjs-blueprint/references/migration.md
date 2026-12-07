# Migrar e refatorar

Mude a estrutura enquanto o app continua sendo entregue. Passos pequenos, cada um verde,
cada um reversível.

## 0. Linha de base

1. Registre as versões (Next, React, ORM, auth) e o destino atual de deploy.
2. Faça o `npm run build` passar. Se não passa, consertar isso é a primeira mudança.
3. Liste rotas e endpoints de API no tracker
   ([../templates/migration-tracker.md](../templates/migration-tracker.md)), em ordem de
   risco: comece por páginas de pouco tráfego e só leitura; deixe auth e pagamentos por último.
4. Escreva testes de caracterização: um teste Playwright por jornada crítica e, para cada
   endpoint de API que você vai mover, um teste que fixa status e formato da resposta como
   são hoje (bugs incluídos; corrija-os em mudanças separadas).

Pronto quando o tracker lista toda rota com um responsável e a suíte de caracterização
passa no código antigo.

## 1. Atualize o Next.js primeiro (se estiver atrasado)

Suba uma major por vez com o codemod oficial (`npx @next/codemod@latest upgrade`), leia o
guia de upgrade de cada major, rode a suíte, publique. Não misture upgrade com troca de roteador.

## 2. Do Pages Router para o App Router

Os dois roteadores rodam no mesmo app; um caminho só pode existir em um deles.

| Pages Router | App Router |
| ------------ | ---------- |
| `pages/_app.tsx`, `_document.tsx` | `app/layout.tsx` (layout raiz, `<html>` e `<body>`) |
| `getServerSideProps` | Server Component assíncrono lendo os dados direto (atrás de `<Suspense>` quando é por requisição) |
| `getStaticProps` + `revalidate` | `"use cache"` + `cacheLife` (ou config de segmento sem Cache Components) |
| `getStaticPaths` | `generateStaticParams` |
| `pages/api/*` | `app/api/*/route.ts` para quem chama de fora; Server Actions para os formulários do próprio app |
| `next/head` | `metadata` / `generateMetadata` |
| `next/router` | `next/navigation` (`useRouter`, `usePathname`, `useSearchParams`) |
| `middleware.ts` | `proxy.ts` (Next 16) |

Por rota: crie a versão em `app/`, apague o arquivo de `pages/` na mesma mudança, rode a
suíte, publique, marque o tracker. Ligue `cacheComponents` só depois que toda rota estiver
em `app/` e passando; ele muda como todas renderizam.

## 3. Organizando um código bagunçado

Sintomas e o movimento que resolve cada um:

| Sintoma | Movimento |
| ------- | --------- |
| SQL ou chamadas de ORM dentro de páginas, componentes ou handlers de API | extraia para `features/<x>/repository.ts`, sem mudar nada; depois chame de lá |
| regras de negócio dentro de handlers ou componentes | extraia para `service.ts` com um teste que fixa o comportamento atual |
| nenhuma validação na fronteira | crie um schema Zod em `schema.ts`; faça o parse no service |
| checagens de auth espalhadas ou faltando | `lib/session.ts` com `requireUser()`; ponha em toda action e handler, prove com grep |
| `useEffect` + `fetch` para a própria API do app | Server Component lendo o service; mutação por Server Action |
| um `utils.ts` gigante | leve cada função para perto do único chamador, ou para `lib/` se for compartilhada |
| componentes com dez props booleanas | separe por `variant`, ou em componentes distintos (design-system.md) |
| variáveis de ambiente lidas em todo lugar | `src/env.ts` com Zod; troque `process.env.X` uma a uma |

Regras:
- Um tipo de movimento por pull request; refatoração nunca muda comportamento no mesmo PR.
- Testes de caracterização antes de qualquer extração; o teste passa antes e depois.
- Apague o caminho antigo assim que nada mais o importar (o `grep` é a prova).
- Se um movimento leva mais de um dia, é grande demais: divida.

## 4. Mudanças de dados e schema

Expandir, migrar, contrair: adicione a coluna ou tabela nova, grave nas duas, faça o
backfill, leia da nova, e apague a antiga numa release seguinte. Cada passo é uma
migration própria e um deploy próprio.

## Relatório

No fim de cada sessão: linhas marcadas, linhas restantes, testes adicionados, e tudo que
foi encontrado e deliberadamente não corrigido (com o motivo).
