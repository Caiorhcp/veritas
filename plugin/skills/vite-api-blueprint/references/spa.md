# A SPA

## Onde cada estado mora

| Estado | Lugar | Exemplo |
| ------ | ----- | ------- |
| dados da API | TanStack Query | lista de projetos, usuário atual (`["me"]`) |
| estado de UI compartilhável | a URL (`useSearchParams`) | filtros, aba, página, ordenação |
| estado de formulário | React Hook Form | campos do login, erros |
| estado local de UI | `useState` / `useReducer` | um diálogo aberto, um hover |
| estado global só do cliente | Zustand em `src/store/` | tema, menu lateral recolhido, passo do onboarding |

Nunca copie dados de query para Zustand ou `useState`; derive. Uma store Zustand que guarda
algo da API é um bug de cache esperando para acontecer.

## Busca de dados

- Um `features/<x>/api.ts` por feature, com hooks de query `useXxx()` e de mutation
  `useCreateXxx()`. Componentes nunca chamam `fetch` ou `api()` direto.
- `api(caminho, schema, init)` manda `credentials: "include"`, valida o corpo de sucesso com o
  schema compartilhado e transforma corpos de erro em `ApiError { status, body: { code, message } }`.
- Query keys: um array que começa pelo nome da feature (`["projects"]`, `["projects", id]`).
  Mutations invalidam a key mais estreita que cobre o que mudou; use `setQueryData` quando a
  resposta já é o valor novo (o login preenche `["me"]`).
- Padrões: `staleTime: 30_000` global; `retry: false` em `["me"]`, para um 401 ser respondido
  uma vez só. Atualização otimista só onde a latência é sentida (toggles, reordenação), com
  rollback no `onError`.
- O logout limpa todo o cache de queries, para o próximo usuário nunca ver os dados do anterior.

## Rotas

`routes/AppRoutes.tsx` concentra todas as rotas. Primeiro as públicas, depois uma rota de
layout `RequireAuth` (lê `useMe()`: pendente → carregando, `null` → `<Navigate to="/sign-in">`),
depois o layout `AppShell`, depois as páginas. Páginas logadas são chunks `lazy()`; a página de
login fica no bundle principal porque é o primeiro paint de quem chega. A guarda é só UX: a API
confere a sessão em toda requisição.

O React Router 8 exporta tudo de `react-router`; projetos mais antigos importam de
`react-router-dom`. Data routers (`createBrowserRouter` com loaders) são uma opção quando você
quer prefetch por rota; com o TanStack Query cuidando dos dados, `<Routes>` declarativo basta.

## Formulários

```tsx
const { register, handleSubmit, formState: { errors } } =
  useForm({ resolver: zodResolver(projectInputSchema) });
```

Use o schema compartilhado, não uma cópia. Mostre o erro do campo embaixo dele com
`aria-describedby`; mostre o erro do servidor (`mutation.error.message`) num parágrafo com
`role="alert"`. Converta `ApiError.body.details` em `setError(caminho, ...)` quando o servidor
valida algo que o cliente não consegue (unicidade).

## Ambiente e build

- `src/env.ts` valida `import.meta.env` com Zod. Só variáveis `VITE_*` chegam ao bundle, e tudo
  no bundle é público.
- `VITE_API_URL` tem padrão `/api`; o servidor de dev e o `vite preview` fazem proxy de `/api`
  para a API, então os cookies são de mesma origem em desenvolvimento.
- Orçamento: confira a saída do `vite build` a cada feature. Bibliotecas grandes (gráficos,
  editores) carregam com `lazy()` na rota que precisa. O Zod é a maior dependência
  compartilhada; se o chunk inicial importar muito, meça o `zod/mini` na SPA.

## Base de acessibilidade e UX

Toda página tem um `h1`; um skip link leva a `#main`; o foco vai para o título da página após
a navegação quando o conteúdo muda por inteiro; os estados de carregando, vazio, erro e sucesso
são todos desenhados; botões são `<button>`, links são `<a>`. Detalhes em
[design-system.md](design-system.md).
