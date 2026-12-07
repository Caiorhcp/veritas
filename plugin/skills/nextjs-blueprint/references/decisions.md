# Decisões de arquitetura

Cada seção traz o padrão, as forças que tiram você dele e o que escrever no ADR. Os números
são pontos de partida; troque pelos do projeto.

## Quando o Next.js serve

Padrão: um app Next.js guarda UI, Server Actions e camada de dados.
Saia dele quando: o produto é uma SPA com login, sem páginas públicas, e já existe uma API
separada (Vite + essa API é mais simples); ou a maior parte do tráfego são conexões longas
(chat, jogos), melhor atendidas por um servidor dedicado; ou o time é quase todo backend
em outra linguagem e a UI é fina.

## Monólito ou API separada

Padrão: monólito. Server Actions chamam services direto; Route Handlers existem só para
quem chama de fora (webhooks, app mobile, API pública).
Separe quando: um segundo cliente (mobile, parceiro) precisa das mesmas regras **e** os
ritmos de release são diferentes, ou uma parte precisa escalar ou subir de forma
independente. O primeiro passo é barato: a camada `features/<x>/service.ts` já é a API;
exponha via Route Handlers com os mesmos schemas Zod antes de levar para outro processo.

## Estratégia de renderização

Padrão: casca estática + partes por usuário em streaming (Cache Components). Totalmente
estático para marketing e documentação; totalmente dinâmico só para páginas inteiramente
por requisição.
Registre: quais rotas são `○`, `◐`, `ƒ`, e por que cada `ƒ` é necessária.

## Multi-tenancy

| Opção | Escolha quando | Custo |
| ----- | -------------- | ----- |
| coluna `tenantId` em toda tabela, filtrada nos repositories | padrão; até milhares de tenants | um filtro esquecido vaza dados: imponha nos repositories e teste |
| + Row Level Security do Postgres | dados regulados, ou muita gente escrevendo queries | variável de sessão por requisição; debug mais difícil |
| schema por tenant | poucos tenants grandes que precisam de restore individual | migrations rodam N vezes |
| banco por tenant | isolamento contratual ou residência de dados | provisionamento e pooling por tenant |

Resolva o tenant uma vez (subdomínio, segmento de caminho ou a associação do usuário) em
`lib/session.ts`, devolva `{ user, tenantId }` e passe `tenantId` adiante exatamente como o
`userId`. O plugin de organização do Better Auth cobre associação e papéis.

## Jobs e cron

Server Actions precisam terminar numa requisição. Tudo que leva mais de ~5 s, é
reprocessado ou agendado é um job.

- **Agendado**: Vercel Cron ou o agendador do host chama um Route Handler
  (`app/api/cron/<job>/route.ts`) protegido por um header secreto; o handler chama
  `features/<x>/jobs.ts`.
- **Em fila**: uma fila gerenciada (Inngest, Trigger.dev, QStash, SQS) ou uma tabela
  Postgres lida por um worker (`pg-boss`) quando você hospeda e o volume é modesto.
- Todo job é idempotente (seguro de rodar duas vezes) e registra início, fim e falha.

## Upload de arquivos

Padrão: upload direto para object storage (S3, R2, Vercel Blob) com uma URL pré-assinada
criada por uma Server Action depois de `requireUser()` e da checagem de tamanho/MIME.
Guarde só a chave no Postgres; sirva arquivos privados por URLs assinadas de vida curta.
Nunca grave uploads no disco do app; containers e funções serverless perdem esse disco.

## Provedor de auth

Padrão: Better Auth no banco do app. Provedor hospedado (Clerk, Auth0, WorkOS) quando
precisar de SSO/SCIM corporativo agora, ou quando o time não pode guardar hashes de senha.
Registre o custo de saída: exportar usuários e migrar hashes de senha.

## Estado no cliente

Padrão: nenhum. Server Components buscam, formulários postam em actions, `useActionState`
mostra resultados. Adicione TanStack Query só para polling no cliente ou listas infinitas;
uma store (Zustand) só para estado compartilhado por client components distantes.

## Escrevendo o ADR

Copie [../templates/adr-template.md](../templates/adr-template.md). Uma decisão por arquivo,
numerada, nunca editada depois de aceita; um ADR novo substitui o antigo e aponta para ele.
