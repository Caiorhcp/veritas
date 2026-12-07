# Arquitetura: camadas, fronteiras, erros, logs

## Conteúdo

- [Camadas e o que cada uma pode importar](#camadas)
- [Server Actions ou Route Handlers](#server-actions-ou-route-handlers)
- [Server e Client Components](#server-e-client-components)
- [Erros](#erros)
- [Logs](#logs)
- [Onde um arquivo novo mora](#onde-um-arquivo-novo-mora)

## Camadas

| Camada | Mora em | Pode importar | Não pode |
| ------ | ------- | ------------- | -------- |
| Rota | `src/app/**` | features (actions, components, service para leituras), components, lib | conter SQL ou regra de negócio |
| Action | `features/<x>/actions.ts` | `lib/session`, service, `next/cache`, `next/navigation` | conter SQL; pular `requireUser()` |
| Service | `features/<x>/service.ts` | schema, repository, `lib/errors` | importar `next/*`, ler cookies/headers, saber de formulários |
| Repository | `features/<x>/repository.ts` | `lib/db`, `db/schema`, `drizzle-orm` | validar, autorizar, lançar erros com cara de HTTP |
| Schema | `features/<x>/schema.ts` | `zod` | importar qualquer outra coisa do app |
| UI compartilhada | `components/<nível>/` | só níveis abaixo | importar features ou buscar dados (atoms, molecules) |

Por que essa divisão compensa:

- **O service recebe `userId` como argumento.** A mesma função roda a partir de uma Server
  Action, um Route Handler, um cron ou um teste. É a unidade que você testa.
- **O repository filtra toda query por dono ou tenant.** "Buscar por id" não existe;
  "buscar do dono" existe. Uma checagem esquecida devolve nada, em vez da linha de outra pessoa.
- **O schema é o contrato da fronteira.** Faça o parse na entrada do service
  (`projectInput.parse`), assim actions, rotas e jobs recebem a mesma validação.

Só cresça a estrutura quando o código pedir. Uma feature com uma leitura e nenhuma regra
pode começar com `queries.ts` e sem service; o service entra quando aparecer a primeira regra.

## Server Actions ou Route Handlers

| Use **Server Action** quando | Use **Route Handler** (`app/**/route.ts`) quando |
| ---------------------------- | ------------------------------------------------ |
| a sua própria UI altera dados (formulários, botões) | quem chama não é a sua UI: webhooks, apps mobile, parceiros, serviços de cron |
| progressive enhancement importa (funciona antes do JS carregar) | você precisa de um contrato HTTP específico: status, headers, streaming, download |
| quem chama é um componente React | você precisa de GET com semântica de cache, ou de uma API pública |

Regras para os dois:

1. **Cada um é um endpoint público.** Uma Server Action pode ser chamada com um POST
   forjado mesmo que nenhum botão a mostre. Autentique e autorize dentro dela, sempre.
2. **Valide a entrada com Zod**, via service.
3. **Devolva dados, não exceções, para falhas esperadas.** Actions devolvem
   `ActionResult` (`{ ok: true, data } | { ok: false, error, fieldErrors? }`); Route
   Handlers devolvem um status e um corpo JSON.
4. **Revalide depois de uma mutação bem-sucedida**, nunca antes.
5. **`redirect()` lança de propósito.** Chame depois do `try/catch`, não dentro, senão o
   catch engole o redirect.
6. **Webhooks** leem o corpo cru (`await request.text()`), verificam a assinatura
   primeiro e são idempotentes pelo id do evento.
7. Leituras de dados para páginas não passam por actions nem pela sua própria API:
   Server Components chamam o service direto.

## Server e Client Components

- Server por padrão. Ponha `"use client"` só no componente que precisa de estado,
  efeitos, APIs do navegador ou handlers de evento, e mantenha-o como folha: passe dados
  buscados no servidor como props.
- Um client component não pode importar módulos só de servidor (`lib/db`, `lib/auth`). O
  import de `server-only` em `lib/session.ts` transforma esse erro em erro de build.
- Formulários: `<form action={serverAction}>` mais `useActionState` para erros e
  `useFormStatus` para o estado pendente. Funciona sem JavaScript e não precisa de
  biblioteca de fetch no cliente. Use React Hook Form só para formulários complexos no
  cliente (vários passos, listas dinâmicas), com o mesmo schema Zod.
- Bibliotecas de dados no cliente (TanStack Query, SWR) servem para estado vivo no
  cliente: polling, scroll infinito, listas otimistas. Não para a primeira renderização.

## Erros

Dois tipos, tratados de formas diferentes:

| Tipo | Exemplos | Para onde vai |
| ---- | -------- | ------------- |
| Esperado | entrada inválida, não encontrado, não permitido, limite atingido | `ZodError` ou `AppError(code, message)` → `toActionError` → `ActionResult` mostrado no formulário |
| Inesperado | bug, banco fora, timeout de terceiro | lançado → registrado → o `error.tsx` mais próximo mostra uma mensagem genérica e o digest |

- `app/error.tsx` (client component) captura erros de renderização por segmento de rota.
  Crie `app/global-error.tsx` só se o próprio layout raiz puder falhar.
- `notFound()` de `next/navigation` renderiza o `not-found.tsx` mais próximo.
- Nunca mande ao cliente o `err.message` de um erro inesperado; ele pode carregar SQL ou
  segredos. `toActionError` registra e devolve um texto fixo.
- Não embrulhe tudo em try/catch. Capture onde dá para fazer algo útil (transformar um
  erro esperado em mensagem); deixe o resto chegar ao boundary.

## Logs

- `pino` para stdout em JSON. Vercel, Docker e log drains leem sem configuração.
- Registre nas fronteiras: erro inesperado (com `err`), evento de segurança (rajada de
  login falho, acesso proibido), chamada externa lenta. Não toda requisição.
- `redact` de senhas, tokens, cookies e headers de autorização na config do logger.
  Dado pessoal (nome, e-mail, CPF) é registrado pelo id, não pelo valor.
- Para tracing e métricas, o Next.js suporta OpenTelemetry via `instrumentation.ts`;
  adicione quando houver um backend para receber os spans.

## Onde um arquivo novo mora

| Você está adicionando… | Coloque em |
| ---------------------- | ---------- |
| uma page, layout, loading ou UI de erro | `src/app/<rota>/` |
| um webhook ou endpoint de API pública | `src/app/api/<nome>/route.ts`, chamando um service |
| uma regra de negócio | `features/<x>/service.ts` |
| uma query | `features/<x>/repository.ts` |
| um formulário de uma feature | `features/<x>/components/` |
| botão, input, badge usados em qualquer lugar | `components/atoms/` |
| label + input + erro, uma caixa de busca | `components/molecules/` |
| um cabeçalho, uma tabela de dados usada por duas features | `components/organisms/` |
| um esqueleto de página reaproveitado por várias rotas | `components/templates/` |
| um helper usado por duas features | `src/lib/` |
| um job em segundo plano | `features/<x>/jobs.ts`, disparado por um Route Handler ([decisões](decisions.md#jobs-e-cron)) |
