# Decisões

Cada seção traz: o padrão, as forças que o mudam e o que escrever no ADR. Registre toda escolha
fora do padrão com `templates/adr-template.md`.

## SPA + API ou full-stack

**Padrão: SPA + API** quando o produto vive atrás de login, a API tem ou terá outro cliente
(app mobile, parceiros, integrações, workers) e o time quer publicar a API de forma independente.

**Full-stack (Next.js, React Router em modo framework, TanStack Start)** quando páginas públicas
precisam de SEO e primeiro paint rápido, a maioria das telas lê dados do próprio usuário e
existe um cliente só. Meio-termo: mantenha a SPA e coloque as páginas de marketing num gerador
de site estático.

Sinais para rever: aparece um segundo cliente (→ separar), ou mais de um terço das rotas são
públicas e indexadas (→ full-stack ou um site de marketing à parte).

## Hono ou NestJS

| Força | Hono (padrão) | NestJS |
| ----- | ------------- | ------ |
| tamanho do time | 1 a 6 pessoas | vários times, módulos com dono |
| estilo | funções, ligação explícita | classes, DI, decorators |
| cold start, consumo | pequeno | maior |
| testes | `app.request()`, sem servidor | `Test.createTestingModule`, supertest |
| runtime | Bun, Node, workers de edge | Node |

Escolha Nest quando o time já entrega com Nest, ou quando preocupações transversais (guards,
interceptors, CQRS) são o trabalho do dia a dia. Fora isso, Hono: menos código por endpoint e
menos para aprender. Nos dois casos o contrato compartilhado e as camadas ficam. Veja
[nestjs-alternative.md](nestjs-alternative.md).

## REST ou RPC

**Padrão: REST + OpenAPI** documentado a partir dos schemas Zod compartilhados. Qualquer
cliente consome, cache e códigos de status são os de sempre, o contrato é explícito.

**RPC do Hono (`hc<AppType>`)** dá tipos de ponta a ponta sem pacote de schemas, mas prende a
SPA aos tipos TypeScript da API e ao Hono, e só clientes TypeScript ganham. Bom para uma SPA
interna de administração que nunca terá outro consumidor. **tRPC** é a mesma troca, com uma API
que não tem cara de HTTP. **GraphQL** quando muitos clientes precisam de formatos diferentes de
um grafo grande e o time vai operar o ferramental (persisted queries, limite de profundidade,
dataloaders).

## Auth

| Opção | Escolha quando |
| ----- | -------------- |
| sessão em cookie, tabelas próprias (padrão) | clientes só de navegador, você é dono da tabela de usuários |
| JWT curto + refresh rotativo | clientes mobile/CLI/parceiros, ou verificação sem estado entre serviços |
| provedor hospedado (Clerk, Auth0, Cognito, WorkOS) | SSO/SAML, MFA, compliance ou administração de usuários são requisitos agora |
| lib de auth (Better Auth, padrões no estilo Lucia) | muitos provedores e fluxos, ainda no seu banco |

Qualquer que seja a escolha: senhas com Argon2id, login com rate limit, sessões revogáveis,
nenhum token em `localStorage`. O ADR diz quais clientes existem e quem pode revogar acesso.

## Multi-tenancy

1. **Tabelas compartilhadas + coluna `org_id` (padrão).** Toda tabela de tenant tem `org_id`,
   toda função de repository recebe esse id, toda query filtra por ele e existe um teste entre
   tenants por módulo. Acrescente row-level security do Postgres como segunda tranca quando o
   schema estabilizar.
2. **Schema por tenant** quando tenants precisam de campos próprios ou restauração isolada; as
   migrations rodam N vezes.
3. **Banco por tenant** para isolamento contratual ou tenants de tamanhos muito diferentes; o
   custo de operação cresce com o número de tenants.

A sessão guarda o `orgId` ativo; trocar de organização é uma requisição que confere a
membership. Papéis ficam na linha da membership, não no usuário.

## Jobs em segundo plano e agendamento

- Poucos jobs por minuto, retentativas toleráveis: uma fila sobre o Postgres (pg-boss, Graphile
  Worker) num segundo processo da mesma imagem. Nenhuma infraestrutura nova.
- Volume alto ou fan-out: Redis + BullMQ, ou a fila da nuvem.
- Trabalho agendado: o cron da plataforma chamando um endpoint interno autenticado, ou o
  agendador da fila. Nunca `setInterval` no processo da API (várias instâncias = várias execuções).
- Jobs são idempotentes (uma chave por job), e o worker usa a mesma camada de service das rotas.

## Upload de arquivos

Padrão: URLs pré-assinadas. A SPA pede à API uma URL de upload (`POST /uploads` com nome, tipo e
tamanho, validados com Zod), envia direto para o object storage e depois confirma; a API guarda
a chave, não o arquivo. Limite tipo e tamanho ao assinar, sirva arquivos privados por URLs GET
assinadas de vida curta, e faça varredura se usuários compartilham arquivos entre si. Passar o
upload pela API só vale para arquivos pequenos (< 5 MB) e pouco volume.

## Biblioteca de estado no cliente

TanStack Query para estado do servidor não é opcional neste blueprint. Para estado do cliente,
comece com `useState` e a URL; adicione Zustand quando dois componentes distantes precisarem do
mesmo valor só do cliente. Redux Toolkit só em código que já usa.
