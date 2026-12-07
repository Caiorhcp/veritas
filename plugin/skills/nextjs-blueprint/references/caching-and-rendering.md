# Cache e renderização (Cache Components ligado)

Com `cacheComponents: true` toda rota é construída como uma casca estática mais buracos
dinâmicos. Seu trabalho, por componente, é responder uma pergunta: de quem é este dado, e
quão fresco ele precisa estar?

## Decida por componente

| Dado | Faça | Exemplo |
| ---- | ---- | ------- |
| igual para todos, muda raramente | `"use cache"` + `cacheLife("days")` + `cacheTag("x")` | texto de marketing, preços de planos |
| igual para todos, muda quando alguém escreve | `"use cache"` + `cacheTag("x")`, invalide na action | catálogo público, posts do blog |
| por usuário, precisa estar fresco | sem cache; leia num componente dentro de `<Suspense>` | a lista de projetos do usuário |
| por usuário, caro, um pouco velho tudo bem | `"use cache: private"` com `cacheLife` curto | contadores do dashboard |
| depende da requisição mas não do usuário | passe o valor como argumento para uma função com cache | idioma, um search param |

Regras:

1. Uma função marcada com `"use cache"` não pode chamar `cookies()`, `headers()` nem a
   sessão. Leia fora e passe valores simples; os argumentos entram na chave do cache.
2. Tag por entidade: `cacheTag("projects")` para listas, ``cacheTag(`project:${id}`)`` para um item.
3. Ponha o `<Suspense>` o mais baixo possível, para que títulos, formulários e navegação
   fiquem na casca estática. A página `/projects` do starter é o padrão.
4. Nunca cacheie algo filtrado por `userId` com `"use cache"` simples: se o id ficasse
   fora dos argumentos, o resultado seria compartilhado entre usuários na mesma chave.

```ts
// features/catalog/repository.ts
import { cacheLife, cacheTag } from "next/cache";

export async function listPublicItems() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.select().from(items).where(eq(items.published, true));
}
```

## Depois de uma mutação

| Você quer | Chame | Onde |
| --------- | ----- | ---- |
| que quem escreveu veja agora | `updateTag("catalog")` | Server Action |
| que os outros vejam logo, sem bloquear | `revalidateTag("catalog", "max")` | Server Action ou Route Handler (webhooks) |
| que os dados sem cache de uma rota renderizem de novo | `revalidatePath("/projects")` | Server Action |

O starter usa `revalidatePath` porque a lista de projetos não tem cache nenhum; quando
você cachear algo, troque essa action para `updateTag`.

## Route Handlers

Handlers GET são pré-renderizados quando não leem nada da requisição. Um health check, ou
qualquer coisa que precise rodar sempre, começa com `await connection()` (de `next/server`).

## Lendo a saída do build

`○` estático, `◐` prerender parcial (casca estática + buracos em streaming), `ƒ` dinâmico.
Uma página que você esperava `◐` aparecendo como `ƒ` normalmente lê dados da requisição
alto demais na árvore. Um erro de build que fala em "blocking route" significa uma leitura
da requisição sem `<Suspense>` acima.

Pronto quando: toda leitura de dados do app cai numa linha da primeira tabela, e a tabela
do build bate com o que você esperava para cada rota.
