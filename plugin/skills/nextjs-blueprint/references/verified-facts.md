# Fatos verificados

Contra o que este blueprint foi conferido, como, e o que não foi conferido. Quando a
documentação instalada (`node_modules/next/dist/docs/`) discordar deste arquivo, ela vence.

## Versões com que o starter foi testado

| Pacote | Versão | Como foi conferido |
| ------ | ------ | ------------------ |
| next, eslint-config-next | 16.4.6 | `next build`, `next typegen`, `next start` |
| react, react-dom | 19.3.0 | build e e2e |
| better-auth (+ adapter drizzle) | 1.7.29 | e2e de cadastro, login, logout e redirect protegido |
| drizzle-orm / drizzle-kit | 0.45.4 / 0.31.11 | `db:migrate` num Postgres 18 vazio |
| zod | 4.6.7 | testes de unidade |
| tailwindcss | 4.3.3 | saída do build |
| vitest | 5.1.2 | `npm test` (testes de service no PGlite 0.6.1) |
| @playwright/test | 1.65.1 | `npm run e2e`, 2 testes, Chromium |

Comandos rodados no starter, todos com saída 0: `npm run lint`, `npm run typecheck`,
`npm test`, `npm run build`, `npm run db:migrate`, `npm run e2e`.

## Conferido na documentação do Next.js 16 que vem no `node_modules`

- `cacheComponents: true` no `next.config.ts` liga `"use cache"`, `cacheLife`, `cacheTag`
  e Partial Prerendering; leituras de tempo de requisição (`cookies()`, `headers()`,
  dados sem cache) precisam ficar atrás de `<Suspense>` ou o build falha.
- `updateTag(tag)` expira uma tag na hora (o usuário lê o que acabou de escrever) e é
  feito para Server Actions. `revalidateTag(tag, "max")` é a forma recomendada de
  stale-while-revalidate. `revalidatePath(path)` continua valendo para atualizar a rota.
- `"use cache: private"` existe para cachear dados que dependem da requisição.
- O arquivo de middleware é `src/proxy.ts` (renomeado de `middleware.ts`).
- Route Handlers GET são pré-renderizados a menos que leiam dados da requisição;
  `await connection()` faz um deles rodar a cada requisição.

## Não verificado (diga isso se depender disso)

- Um deploy real na Vercel e uma execução real no GitHub Actions. O workflow é a mesma
  sequência de comandos que passou localmente, mas não foi executado no GitHub.
- `docker build` do `Dockerfile` (a saída standalone que ele copia foi gerada pelo
  `next build`; a imagem em si não foi construída no teste).
- Provedores OAuth, verificação de e-mail e redefinição de senha do Better Auth.
- As orientações de i18n em [security-and-seo.md](security-and-seo.md#i18n).

## Outras versões

Se o projeto não está no Next.js 16:

- **Next 15**: o arquivo é `middleware.ts`, não `proxy.ts`. `cacheComponents` não existe;
  `"use cache"` fica atrás de uma flag experimental. Use `revalidatePath` /
  `revalidateTag` com um argumento só, e `export const dynamic` onde precisar. `params` e
  `searchParams` já são Promises.
- **Next 14 ou anterior**: `params` são objetos comuns e `cookies()` é síncrono. Atualize
  primeiro (Modo 4), com os codemods oficiais, antes de aplicar este blueprint.
- **Outras bibliotecas**: Zod 3 usa `z.string().email()` em vez de `z.email()`;
  Tailwind 3 guarda tokens no `tailwind.config` em vez de `@theme`. Leia o changelog do
  pacote instalado antes de copiar código do starter.
