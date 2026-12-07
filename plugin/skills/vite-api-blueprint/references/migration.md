# Migração

Regra zero: a `main` continua publicável depois de cada mudança. Copie
`templates/migration-tracker.md` para `docs/migration.md` e preencha a linha de base primeiro.

## Linha de base

1. Anote versões (React, bundler, router, TypeScript, Node) e o tempo de build.
2. Deixe o build atual verde; corrija ou coloque em quarentena os testes instáveis, com um ticket.
3. Testes de caracterização para o que você vai mexer: um teste Playwright por jornada crítica
   (login, o fluxo principal de criar/editar, checkout) e, na API, snapshots de requisição e
   resposta dos endpoints que a SPA chama. Eles fixam o comportamento de hoje, bugs inclusive.

## Do Create React App para o Vite

O CRA está descontinuado; a troca é mecânica e cabe em um ou dois PRs.

1. `npm rm react-scripts`; adicione `vite`, `@vitejs/plugin-react`, `vitest`.
2. Mova `public/index.html` para a raiz como `index.html`; troque `%PUBLIC_URL%` por `/`;
   adicione `<script type="module" src="/src/main.tsx"></script>` (renomeie `index.tsx` se preciso).
3. Env: `REACT_APP_*` → `VITE_*`, `process.env.X` → `import.meta.env.VITE_X`. Crie `src/env.ts`
   com Zod para um valor faltando falhar na subida. Procure sobras:
   `grep -rn "process.env\|REACT_APP_" src`.
4. `vite.config.ts`: o plugin do React, o alias `@`, `server.proxy` no lugar do campo `"proxy"`
   do CRA, `build.outDir: "build"` se o deploy espera essa pasta.
5. SVG como componente (`import { ReactComponent }`) → `vite-plugin-svgr` ou `<img>` simples.
   Arquivos com JSX precisam terminar em `.jsx`/`.tsx`.
6. Jest → Vitest: globals desligados, `vi` no lugar de `jest`, ambiente `jsdom` para testes de
   componente. Rode os dois runners por um PR se a suíte for grande.
7. Scripts: `start` → `vite`, `build` → `vite build`, `test` → `vitest`.
8. Pronto quando a suíte de caracterização passa contra o `vite preview` e contra o build publicado.

## De componentes gordos para camadas

Um "componente gordo" busca, transforma, valida e renderiza. Tire uma responsabilidade por PR,
nesta ordem, sempre atrás de um teste passando:

1. **Tipos.** Escreva o schema Zod do payload que o componente recebe, em `packages/shared`
   (ou `src/schemas/` até o monorepo existir). Valide a resposta com ele. A primeira falha de
   parse em staging é uma descoberta, não um incômodo.
2. **Busca.** Leve `useEffect` + `fetch` + `useState(loading)` para `features/<x>/api.ts` como
   um hook `useQuery`. Apague o estado manual de carregando e erro.
3. **Mutations.** Cada handler de submit vira um `useMutation` com invalidação.
4. **Formulários.** Validação feita à mão → React Hook Form + `zodResolver(schema)`.
5. **Renderização.** Divida o que sobrou em organismo (feature) + atoms/molecules (compartilhados).
6. **Estado global.** Context ou slices de Redux que espelham dados do servidor são apagados
   quando o hook de query passa a ser o dono; o que fica é estado só do cliente, para o Zustand.

## De API sem tipos para schemas compartilhados

1. Liste no acompanhamento os endpoints que a SPA chama (procure `fetch(`, `axios.`).
2. Para cada endpoint, escreva os schemas de requisição e resposta no `shared` e valide primeiro
   do lado da SPA (isso revela o comportamento real da API sem mexer nela).
3. Valide do lado da API com os mesmos schemas (`validate("json", schema)` no Hono, um pipe de
   Zod no Nest, ou um middleware no Express).
4. Padronize o corpo de erro como `{ error: { code, message, requestId, details? } }`; o client
   da SPA aceita os dois formatos durante a transição.
5. Gere o `/openapi.json` a partir dos schemas; adicione o teste de divergência.
6. Pronto por endpoint quando os dois lados importam o schema e não sobra `any` no caminho.

## Regra de negócio fora dos handlers da API

O mesmo padrão no servidor: teste de caracterização no endpoint → extraia `service.ts` com as
regras (recebe ids, devolve tipos compartilhados) → extraia `repository.ts` com as queries
(coloque o filtro de dono aqui; é aqui que bugs de posse aparecem) → o handler encolhe para
validar, chamar e responder.

## Migrations de schema

Expandir → migrar → contrair, cada um num deploy:
1. **Expandir:** adicione a coluna ou tabela nova, anulável ou com default. O código grava nas duas.
2. **Migrar:** preencha em lotes (script ou job) e depois troque as leituras para a coluna nova.
3. **Contrair:** quando nenhuma versão no ar lê a coluna antiga, apague-a.

Renomear é adicionar + preencher + apagar, nunca `ALTER ... RENAME` com código antigo rodando.
Para pôr `NOT NULL` numa tabela grande: adicione um `CHECK ... NOT VALID`, valide e só então
defina `NOT NULL`.
