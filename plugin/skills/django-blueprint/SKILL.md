---
name: django-blueprint
description: Use ao criar, estruturar, revisar ou migrar um projeto Django de produção - projeto novo do zero, settings vindos do ambiente com validação, apps com models, selectors e services atrás de views e serializers finos, user model customizado, autenticação (nativa ou allauth, sessão ou JWT no DRF), Postgres e migrations, WhiteNoise e S3, tarefas em segundo plano (Django Tasks, Celery, Django-Q2), cache, check --deploy, CSP, admin blindado, logs, pytest-django, factory_boy, Playwright, ruff, GitHub Actions, Docker com gunicorn ou uvicorn, deploy em PaaS, README e runbook; design system em templates com HTMX, Alpine e tokens do Tailwind v4, modo escuro e partials atômicos; decisões de arquitetura e ADRs (templates + HTMX ou DRF + SPA, monolito ou serviços, multi-tenancy, views assíncronas, jobs, upload, busca); ou refatorar views e models gordos para services, arrumar settings bagunçados, atualizar o Django ou trocar o user model com o projeto já rodando.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: pt-BR
  summary: Construa, desenhe, decida e migre um projeto Django 6 a partir de um blueprint testado - settings validados pelo ambiente, services e selectors, login por e-mail, templates HTMX sobre tokens do Tailwind v4, API DRF nos mesmos services, Django Tasks, CSP, CI, Docker e ADRs.
  tags:
  - django
  - python
  - drf
  - htmx
  - alpine
  - tailwind
  - postgres
  - uv
  - pytest
  - factory-boy
  - playwright
  - ruff
  - celery
  - django-tasks
  - whitenoise
  - design-system
  - atomic-design
  - github-actions
  - docker
  - gunicorn
  - adr
  - migracao
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Blueprint de produção para Django

Uma skill, quatro modos. Escolha o modo pelo pedido e siga só a seção dele:

| A pessoa quer… | Modo |
| -------------- | ---- |
| começar um projeto Django, ou deixar um pronto para produção | [1. Construir](#modo-1-construir) |
| criar ou corrigir tokens, componentes de template, modo escuro, acessibilidade | [2. Design system](#modo-2-design-system) |
| escolher entre opções, ou registrar uma escolha | [3. Decidir](#modo-3-decidir) |
| desembaraçar views gordas, settings bagunçados, atualizar o Django, trocar o user model | [4. Migrar](#modo-4-migrar) |

O starter foi rodado em 2026-12-02 com **Python 3.13, Django 6.1.4, DRF 3.18, django-tasks-db
0.13, django-htmx 1.29, WhiteNoise 6.12, psycopg 3.3, pytest 9 + pytest-django 4.14, ruff
0.17, Tailwind 4.3, htmx 2.0 e Postgres 18**. O que foi rodado, o que só foi lido e o que
não foi conferido: [verified-facts.md](references/verified-facts.md).

## Antes de qualquer modo: leia o projeto

1. Leia o `pyproject.toml` (ou `requirements*.txt`) e o lockfile: major do Django, DRF,
   pacotes de auth, fila de tarefas, versão do Python. Rode `python -m django --version` se
   houver venv.
2. Ache os settings: um módulo, um pacote `settings/` ou `DJANGO_SETTINGS_MODULE` trocando
   de arquivo. Procure `os.environ` e `config(` para ver como o ambiente é lido.
3. Ache o `AUTH_USER_MODEL`. Se ele não existe num projeto com dados, o plano do Modo 4 muda.
4. Ache o front: só templates, templates + HTMX/Alpine, DRF + SPA separada, ou os dois.
5. Em projeto existente, as convenções dele valem para o código que você mexe; este
   blueprint é o alvo para onde você caminha, uma mudança por vez (Modo 4).

Pronto quando você consegue dizer: versões do Django e do Python, organização dos settings,
user model, mecanismo de auth, estilo do front, executor de tarefas, banco, qual runner de
testes existe.

## A stack e o porquê

| Assunto | Escolha | Por quê | Escolha a alternativa quando |
| ------- | ------- | ------- | ---------------------------- |
| Front | templates + HTMX, tokens do Tailwind v4 | um deploy, nenhum estado de cliente para sincronizar, forms e auth de graça | cliente rico, offline, ou outros consumidores da API: DRF + SPA ([decisões](references/decisions.md#templates--htmx-ou-drf--spa)) |
| API | DRF sobre os mesmos services | a API é outro transporte, não outro domínio | - |
| Settings | um `settings.py`, tudo vindo do ambiente (`django-environ`), falha cedo | um arquivo para ler; prod e dev diferem só no ambiente | - |
| Camadas | models → selectors (leitura) / services (escrita) → views e serializers finos | regras testáveis sem HTTP; views sem graça | ferramenta CRUD sem regra: generic views servem |
| Usuário | `User` customizado com login por e-mail, desde a primeira migration | trocar depois é a migration mais cara do Django | - |
| Auth | views nativas de auth + limite de tentativas no login | nenhuma dependência a mais para e-mail e senha | login social, MFA, verificação de e-mail: [allauth](references/api-and-auth.md#auth-nativa-ou-allauth) |
| Auth da API | `SessionAuthentication` do DRF (mesmo site, CSRF ligado) | o navegador já tem a sessão; nada guardado em JS | app mobile ou clientes de terceiros: SimpleJWT ([api-and-auth](references/api-and-auth.md#sessão-ou-jwt)) |
| Jobs | Django Tasks (`django.tasks`) + worker do `django-tasks-db` | API padrão, sem broker, a fila mora no Postgres | volume alto, agendamentos, encadeamentos, Redis já em uso: Celery ([data-and-tasks](references/data-and-tasks.md#tarefas-em-segundo-plano)) |
| Static / media | storage com manifest do WhiteNoise; compatível com S3 via `django-storages` | sem CDN para começar; media nunca no disco do container | - |
| Qualidade | ruff, pytest-django, factory_boy, Playwright | um só linter/formatador; fixtures como código | - |
| Servidor | gunicorn (WSGI) no Docker | views síncronas, o caminho sem surpresa | views assíncronas ou websockets: workers uvicorn ([decisões](references/decisions.md#views-assíncronas)) |

## Arquitetura (todos os modos)

```
config/settings.py         ambiente → settings, validados no import; urls.py; wsgi.py; asgi.py
apps/core/                 DomainError, handler de exceção do DRF, view de health
apps/<x>/models.py         campos, constraints, @property pequenas; sem fluxos
apps/<x>/selectors.py      leitura: querysets sempre filtrados por dono ou tenant
apps/<x>/services.py       escrita: funções com argumentos nomeados, transações, efeitos em on_commit
apps/<x>/tasks.py          funções @task; recebem ids, não instâncias de model
apps/<x>/forms.py          formato da entrada HTML
apps/<x>/views.py          só HTTP: auth, form, chama service, escolhe template ou partial
apps/<x>/api/              serializers (só formato) + views + urls do DRF
templates/components/atoms|molecules|organisms/   partials com contrato documentado
templates/<x>/             páginas; blocos `{% partialdef %}` servem também de resposta HTMX
```

Regra de dependência: `views/api → services/selectors → models`. Services nunca importam de
views, forms ou `api/`; um service levanta `DomainError`, nunca exceção HTTP ou do DRF.
Regras completas: [architecture.md](references/architecture.md).

## Modo 1: Construir

Comece de [templates/starter/](templates/starter/), um projeto completo verificado com ruff,
`makemigrations --check`, `check --deploy`, 24 testes num Postgres 18 real, o build do
Tailwind e o `collectstatic`. Copie, renomeie `acme`, troque `projects` pelo domínio real.
Cada passo termina num comando que você roda.

1. **Base.** Copie `templates/starter/`, `cp .env.example .env`, `uv sync`,
   `npm install && npm run build`. Pronto: `uv run ruff check .` e
   `uv run python manage.py check` saem com 0.
2. **Settings.** Todo valor que muda entre ambientes vem do ambiente em
   `config/settings.py`; os obrigatórios não têm default. [settings-and-security.md](references/settings-and-security.md).
   Pronto: sem `DJANGO_SECRET_KEY`, a aplicação falha com uma mensagem que cita a variável,
   e uma chave curta com `DJANGO_DEBUG=false` levanta `ImproperlyConfigured`.
3. **User model.** Mantenha `apps/accounts` (e-mail como `USERNAME_FIELD`, manager e admin
   próprios) antes do primeiro `migrate`. Pronto: a `0001_initial` de `accounts` cria
   `User`, e `AUTH_USER_MODEL = "accounts.User"`.
4. **Banco.** Postgres via `DATABASE_URL`; constraints em `Meta.constraints`, não só nos
   forms; `makemigrations`, leia o SQL com `sqlmigrate`, `migrate`. Regras de migration
   segura: [data-and-tasks.md](references/data-and-tasks.md#migrations). Pronto:
   `makemigrations --check --dry-run` diz "No changes detected" e as migrations aplicam num
   banco vazio.
5. **Auth.** `LoginView` nativa com o limite de tentativas, `LogoutView` por POST, um service
   de cadastro. Só adote allauth ou JWT pelos motivos em [api-and-auth.md](references/api-and-auth.md).
   Pronto: os testes de auth passam, inclusive o limite (429) e o e-mail duplicado.
6. **Primeiro app.** `models.py` → `selectors.py` → `services.py` → `forms.py` → `views.py` →
   templates. Toda leitura passa por um selector filtrado pelo dono. Pronto: um teste prova
   que um segundo usuário recebe 404 em toda URL de objeto do primeiro.
7. **Telas com HTMX.** Página inteira na requisição normal, o `#partial` da página quando
   `request.htmx`; melhoria progressiva (os forms funcionam sem JS). [frontend-htmx.md](references/frontend-htmx.md).
   Pronto: os testes garantem que a resposta HTMX não tem `<html` e que o POST normal
   redireciona (PRG).
8. **API.** Views do DRF chamam os mesmos selectors e services; `DomainError` → JSON
   `{"error": {"code", "message"}}`; paginação e throttling ligados por padrão. Pronto: os
   testes da API cobrem 403 anônimo, 404 em objeto alheio, 409 em conflito de domínio e 403
   sem CSRF.
9. **Trabalho em segundo plano.** Funções `@task` enfileiradas com `transaction.on_commit`;
   backend imediato em dev e nos testes, `db_worker` em produção. [data-and-tasks.md](references/data-and-tasks.md#tarefas-em-segundo-plano).
   Pronto: um teste com `django_capture_on_commit_callbacks(execute=True)` vê o efeito.
10. **Static, media, cache.** WhiteNoise + `collectstatic`; media no S3 quando
    `AWS_STORAGE_BUCKET_NAME` existe; `CACHE_URL=redis://…` em produção. Pronto:
    `collectstatic --noinput` passa com o ambiente de produção depois do `npm run build`.
11. **Segurança.** CSP com nonce, HSTS, cookies seguros, admin em `DJANGO_ADMIN_URL`.
    Pronto: `check --deploy --fail-level WARNING` com ambiente de produção sai com 0, e um
    teste prova que o nonce da CSP bate com o do script inline.
12. **Testes e CI.** pytest-django + factory_boy no Postgres; Playwright para um caminho
    principal; `.github/workflows/ci.yml` roda ruff, a checagem de migrations, `check --deploy`
    e pytest num serviço Postgres, e faz o build da imagem. [testing-ci-deploy.md](references/testing-ci-deploy.md).
    Pronto: o workflow passa num pull request.
13. **Deploy.** Imagem Docker (estágio de assets + uv, usuário sem root, gunicorn) ou uma PaaS
    com os mesmos três comandos: `migrate` como etapa de release, web, `db_worker`. Pronto:
    `/health/` responde 200 no app publicado, o login funciona em HTTPS e uma tarefa roda
    no worker.
14. **Entrega.** README (rodar, scripts, organização) e runbook (deploy, health, logs,
    rollback, rotação de segredo, primeiro incidente). Pronto: alguém novo sobe o app só
    com o README.

Relate no fim: os comandos que você rodou e os códigos de saída. Passo sem a checagem
rodada é relatado como não feito.

## Modo 2: Design system

Leia [design-system.md](references/design-system.md) e siga os passos: tokens primeiro
(papéis de cor com orçamento 60-30-10, escala tipográfica, espaçamento de 4px, raios, claro
e escuro com `light-dark()`) em `assets/css/app.css`, depois atoms → molecules → organisms
como partials incluídos `with … only`, cada um com contrato em `{% comment %}` e suas regras
de acessibilidade. O `app.css` e o `templates/components/` do starter são a implementação
de referência.

Pronto quando: nenhum template tem cor crua, tamanho arbitrário ou `style=` inline; todo
atom interativo tem foco visível e alvo de 44px; todo campo tem label e o erro ligado ao
`aria-describedby`; o checklist no fim do design-system.md está marcado; existem capturas
das telas principais no claro e no escuro.

## Modo 3: Decidir

Para perguntas como "HTMX ou React?", "vale separar um serviço?" ou "multi-tenancy por
schema ou por linha?":

1. Leia a seção correspondente de [decisions.md](references/decisions.md).
2. Anote as forças com números (usuários, tenants, requisições, volume de dados, time, prazo).
3. Compare pelo menos duas opções mais "não fazer nada" em custo de construir, operar e desfazer.
4. Recomende uma, e diga qual sinal faria você rever a escolha.
5. Registre com [templates/adr-template.md](templates/adr-template.md) como
   `docs/adr/NNNN-<slug>.md`.

Pronto quando o ADR traz a decisão, as opções rejeitadas com motivo, as consequências e um
gatilho de revisão. Decisões que mudam custo ou tratamento de dados são propostas à pessoa,
não aplicadas em silêncio.

## Modo 4: Migrar

Leia [migration.md](references/migration.md). O formato de toda migração:

1. Linha de base: versões, uma rodada de testes verde, a saída do `check --deploy` e testes
   de caracterização que fixam o comportamento atual do que você vai mexer (copie
   [templates/migration-tracker.md](templates/migration-tracker.md)).
2. Uma view, um método de model ou um bloco de settings por mudança. Caminho antigo e novo
   convivem.
3. Depois de cada passo: os testes de caracterização passam, o app sobe, a linha do
   acompanhamento é marcada. Só então o código antigo sai.
4. Mudança de schema vai em expandir → migrar dados → contrair, em deploys separados.

Pronto quando o acompanhamento não tem linha aberta, o caminho antigo sumiu e os testes de
caracterização continuam passando.

## Pegadinhas encontradas ao testar este blueprint

| Sintoma | Causa | Correção |
| ------- | ----- | -------- |
| `RemovedInDjango2028Warning: The EMAIL_HOST setting is deprecated` | o Django 6.1 trocou `EMAIL_*` por `MAILERS` | mapeie a URL de e-mail para `MAILERS` como nos settings do starter |
| toda requisição de teste volta 301 quando a CI roda com `DJANGO_DEBUG=false` | `SECURE_SSL_REDIRECT` vem ligado em produção | a fixture autouse em `tests/conftest.py` desliga |
| `ValueError: Missing staticfiles manifest entry` nos testes | o storage com manifest precisa de `collectstatic` | os testes trocam `STORAGES["staticfiles"]` por `StaticFilesStorage` |
| `npm install` não instala nada e o build diz que `tailwindcss` não existe | a máquina tem `NODE_ENV=production`, então devDependencies são omitidas | as ferramentas de assets ficam em `dependencies` |
| `{% csrf_token %}` sai vazio dentro de um componente | `include … only` descarta o `csrf_token` | passe `csrf_token=csrf_token`; um teste conta os tokens na página |
| `check --deploy` avisa W021 para sempre | preload de HSTS é um compromisso do domínio inteiro | silenciado enquanto `DJANGO_HSTS_PRELOAD` não for `true`, de propósito |
| estilos inline do indicador do htmx bloqueados pela CSP | o htmx injeta um `<style>` | `<meta name="htmx-config" content='{"includeIndicatorStyles": false}'>` |
| `ruff` RUF012 em `REQUIRED_FIELDS = []` | atributo de classe mutável | anote `ClassVar[list[str]]` |
