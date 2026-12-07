# Testes, CI e deploy

## Camadas de teste

| Camada | Ferramenta | O que prova | Arquivo no starter |
| ------ | ---------- | ----------- | ------------------ |
| service | pytest + `db` | regras: trim, unicidade, efeitos depois do commit | `test_projects.py` (início) |
| view | test client do Django | status, redirect, partial ou página, 404 de dono, tokens CSRF renderizados | `test_projects.py`, `test_accounts.py` |
| API | `APIClient` do DRF | 403/404/409/400, formato do erro, CSRF exigido | `test_api.py` |
| navegador | pytest-playwright + `live_server` | o caminho principal com JS e CSS de verdade | `e2e/test_smoke.py` |

- Os testes rodam no **Postgres**, nunca no SQLite: constraints com `Lower()`, `iexact`, JSON
  e busca textual se comportam diferente.
- Factories do factory_boy por model; `factory.django.Password` gera o hash uma vez por
  declaração. Cada teste cria só o que ele afirma.
- `tests/conftest.py` sobrescreve por teste com a fixture `settings`: storage estático
  simples, tarefas imediatas, sem redirecionamento HTTPS, cache limpo.
- Efeitos colaterais: `django_capture_on_commit_callbacks(execute=True)` + `mail.outbox`.
- O e2e fica fora por padrão (`-m 'not e2e'`). Para rodar: `uv sync --group e2e`,
  `uv run playwright install chromium`, `npm run build`, `uv run pytest -m e2e`. O módulo
  define `DJANGO_ALLOW_ASYNC_UNSAFE` porque a API síncrona do Playwright roda um event loop.
- Opcionais e baratos de adicionar: `pytest-xdist` (`-n auto`) quando a suíte passar de um
  minuto; `coverage` com piso em `apps/*/services.py`.

## CI (`.github/workflows/ci.yml`)

Job `test` com um serviço `postgres:18` e ambiente com cara de produção (`DJANGO_DEBUG` sem
valor, um segredo longo só para a CI, hosts explícitos):

1. `uv sync --locked` (falha se o `uv.lock` estiver desatualizado)
2. `ruff check .` e `ruff format --check .`
3. `makemigrations --check --dry-run`
4. `check --deploy --fail-level WARNING`
5. `pytest`

Job `image`: `docker build`, que também roda o build do Tailwind e o `collectstatic`.
Adicione um job `e2e` quando o caminho principal valer mais que o minuto que ele custa.

## Docker

O `Dockerfile` do starter:

- estágio `assets` (Node): `npm ci`, `npm run build` → `static/css/app.css`, `static/vendor/`;
- estágio final: `python:3.13-slim` + o binário do `uv`, `uv sync --locked --no-dev` em
  `/opt/venv`, copia código e assets gerados, `collectstatic` com ambiente descartável,
  usuário sem root, `gunicorn config.wsgi` na porta 8000.

Processos a partir de uma imagem:

| Processo | Comando |
| -------- | ------- |
| release (uma vez por deploy, antes do tráfego) | `python manage.py migrate --noinput` |
| web | padrão da imagem (`gunicorn config.wsgi --bind 0.0.0.0:8000 --workers 3`) |
| worker | `python manage.py db_worker` |

Workers do gunicorn: comece com `2 × CPU + 1` workers síncronos; ponha o `--timeout` acima da
requisição legítima mais lenta e mande o que for mais lento para uma tarefa. ASGI só quando
houver views assíncronas: `gunicorn config.asgi -k uvicorn_worker.UvicornWorker` (pacote
`uvicorn-worker`) ou `uvicorn config.asgi:application --workers N`.

## Opção PaaS

Qualquer plataforma que rode um Dockerfile (ou um buildpack Python) serve, com os mesmos três
processos. Checklist por plataforma:

- defina as variáveis do README; gere a `DJANGO_SECRET_KEY` com
  `python -c "import secrets; print(secrets.token_urlsafe(64))"`;
- comando de release/pré-deploy: `python manage.py migrate --noinput`;
- um segundo serviço (tipo worker) com `python manage.py db_worker`;
- health check em `/health/`. Se a plataforma sondar com um host interno ou IP, inclua esse
  host em `DJANGO_ALLOWED_HOSTS`, senão a sonda recebe 400;
- Postgres gerenciado com backup e recuperação ponto a ponto ligados;
- `CACHE_URL` apontando para um Redis gerenciado quando houver mais de um processo web.

## Essencial do runbook (fica no README)

Deploy, health, logs, rollback (imagem anterior; migrations compatíveis com o código
anterior), rotação de segredo (`SECRET_KEY_FALLBACKS` por um tempo de vida de sessão),
restaurar um backup numa cópia de staging, checklist do primeiro incidente.
