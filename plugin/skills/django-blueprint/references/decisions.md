# Decisões

Cada seção: o padrão, quando escolher outra coisa e quanto custa desfazer. Registre o
resultado com `templates/adr-template.md`.

## Templates + HTMX ou DRF + SPA

**Padrão: templates + HTMX.** Um deploy, um sistema de auth, forms e validação renderizados
pelo Django, nenhum cache de cliente para invalidar, SEO de graça.
**Escolha DRF + SPA (React/Vite) quando** a interface guarda muito estado no cliente
(editores, arrastar e soltar, offline), vários clientes (mobile, parceiros) vão precisar da
mesma API de qualquer jeito, ou um time de front separado entrega no próprio ritmo.
**Meio-termo**: templates na maioria das telas e uma ilha React montada numa página
complexa, alimentada por endpoints DRF na mesma sessão.
**Custo de desfazer**: com services, é barato nos dois sentidos; só views e templates são
reescritos.

## Monolito ou serviços

**Padrão: um projeto Django, com apps como fronteiras.** Separe um serviço só quando uma
parte precisar de outro perfil de escala, outro runtime ou outro ritmo de release, e a
interface dela com o resto já for estreita (poucas funções de service, nenhuma tabela
compartilhada). O primeiro passo é sempre deixar a fronteira explícita dentro do monolito
(chamadas só pelos services). Desfazer uma separação prematura custa caro: transações
distribuídas, dois deploys, falhas de rede.

## Multi-tenancy: por linha ou por schema

| | Por linha (FK `tenant_id` em toda tabela) | Schema por tenant (`django-tenants`) | Banco por tenant |
| - | --- | --- | --- |
| Isolamento | no código (selectors) + RLS do Postgres opcional | search path do Postgres | total |
| Tenants | milhares ou mais | dezenas a poucos milhares | poucos, grandes, regulados |
| Migrations | uma vez | uma vez por schema (lento com muitos tenants) | uma vez por banco |
| Relatórios entre tenants | fáceis | difíceis | difíceis |

**Padrão: por linha**, com o tenant resolvido num middleware, passado explicitamente aos
selectors e services, um índice composto começando por `tenant_id` e um teste por selector
provando que linhas de outro tenant nunca aparecem. Escolha schema quando contratos exigirem
isolamento mais forte e o número de tenants for modesto; banco por tenant para clientes
regulados que exigem isso.

## Views assíncronas

**Padrão: views síncronas sob gunicorn.** Views assíncronas ajudam quando a requisição passa a
maior parte do tempo esperando I/O externo (várias chamadas HTTP em paralelo, streaming,
long-polling, SSE). Custos: servidor ASGI, `sync_to_async` em volta de código pesado de ORM
(ou os métodos assíncronos do ORM), middlewares que suportem async, depuração mais difícil.
Decida por endpoint; trabalho lento vai para uma tarefa de qualquer forma. Websockets:
Django Channels, como decisão à parte.

## Jobs em segundo plano

**Padrão: Django Tasks + `django-tasks-db`** (veja data-and-tasks.md). Celery quando você
precisa de agendamentos, encadeamentos, prioridades e volume além de uma fila no banco, e pode
operar Redis ou RabbitMQ; Django-Q2 quando quer agendamentos tipo cron e tela no admin sem
broker. Reveja quando o atraso da fila ou a carga de escrita da tabela de jobs aparecer nas
métricas do Postgres.

## Upload

**Padrão: storage compatível com S3 via `django-storages`, bucket privado, URLs assinadas.**
Upload pré-assinado direto para o bucket quando os arquivos passam de alguns MB ou chegam em
volume. Disco local só em desenvolvimento.

## Busca

**Padrão: Postgres** (`icontains` → texto completo com `SearchVector` + GIN → `pg_trgm`). Um
motor dedicado quando ajuste de relevância, facetas ou busca entre entidades for função do
produto, e alguém for dono do pipeline de indexação.

## Provedor de autenticação

**Padrão: a auth do próprio Django** (+ allauth para social/MFA). Um provedor de identidade
hospedado quando SSO corporativo entre vários produtos ou conformidade exigir; custo:
fornecedor, sincronização de usuários, desenvolvimento local mais difícil.

## Versão do Django

**Padrão: a última versão estável** para projeto novo (6.1 quando isto foi escrito), a LTS
(5.2) quando o projeto vai ficar longos períodos sem mexida ou uma dependência estiver
atrasada. Caminho de atualização: uma versão de funcionalidades por vez, com avisos ligados,
como em migration.md.
