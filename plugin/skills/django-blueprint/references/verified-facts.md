# Fatos verificados

Contra o que este blueprint foi conferido, como, e o que não foi conferido. Quando a
documentação ou o código do pacote instalado discordar deste arquivo, vale o pacote.

## Versões com que o starter foi testado (2026-12-02, Windows 11, Postgres 18)

| Pacote | Versão | Como foi conferido |
| ------ | ------ | ------------------ |
| Python | 3.13 (gerenciado pelo uv) | `uv sync`, todos os comandos abaixo |
| django | 6.1.4 | migrate, `check --deploy`, 24 testes, `collectstatic` |
| djangorestframework | 3.18.3 | 6 testes de API (auth por sessão, CSRF, paginação, handler de exceção); classifiers do PyPI listam Django 6.1 |
| django-environ | 0.14.0 | `env.db`, `env.cache` (`redis://` → `django.core.cache.backends.redis.RedisCache`), `env.email_url` mapeado para `MAILERS` |
| django-tasks-db | 0.13.0 | `django_tasks_db.DatabaseBackend` e os comandos `db_worker` / `prune_db_task_results` existem no pacote instalado; as migrations dele aplicaram no Postgres 18 |
| django-htmx | 1.29.0 | desvios por `request.htmx` cobertos por testes |
| whitenoise | 6.12.0 | `CompressedManifestStaticFilesStorage` + `collectstatic` com ambiente de produção |
| psycopg | 3.3.9 | todos os testes num cluster Postgres 18 descartável |
| gunicorn | 27.0.1 | só instalado (não roda no Windows) |
| pytest / pytest-django / factory-boy | 9.2 / 4.14 / 3.3.3 | 24 passaram, 1 pulado (e2e) |
| ruff | 0.17.6 | `ruff check` e `ruff format --check` limpos |
| tailwindcss / @tailwindcss/cli | 4.3.5 | `npm run build`; a saída tem as utilities dos tokens e `light-dark()` |
| htmx.org | 2.0.11 | copiado para `static/vendor/` pelo script de build |

Comandos rodados no starter, todos com saída 0: `uv sync`, `makemigrations` (inicial),
`migrate`, `pytest` (com `.env`, e de novo com ambiente de produção e sem `.env`),
`ruff check .`, `ruff format --check .`, `makemigrations --check --dry-run` ("No changes
detected"), `check --deploy --fail-level WARNING` com ambiente de produção ("no issues (1
silenced)": W021), `npm install`, `npm run build`, `collectstatic --noinput`. Sem
`DJANGO_SECRET_KEY`, a inicialização falha com "Set the DJANGO_SECRET_KEY environment variable".

## Lido na documentação oficial (docs.djangoproject.com, 6.1)

- O Django 6.1 suporta Python 3.12 a 3.15; traz fetch modes nos campos de model
  (`QuerySet.fetch_mode`, `FETCH_ONE`/`FETCH_PEERS`/`FETCH_RAISE`) e a tag `csp_nonce_attr`
  (notas de versão; o starter usa `nonce="{{ csp_nonce }}"`).
- `MAILERS` substitui o `EMAIL_BACKEND` e os settings `EMAIL_*` (descontinuados, remoção
  marcada para o "Django 2028"); os avisos apareceram na primeira rodada de testes. O
  runner de testes troca o `MAILERS` pelo backend de memória. Os nomes das opções de SMTP
  foram lidos no `EmailBackend.__init__` instalado (host, port, username, password,
  use_tls, use_ssl, timeout).
- Framework de Tasks: o Django traz só os backends imediato e dummy, "for development and
  testing only"; produção precisa de backend e worker de terceiros.
- CSP: `SECURE_CSP`, `SECURE_CSP_REPORT_ONLY`, constantes `CSP.*` incluindo `UNSAFE_EVAL`.
- Partials de template: `{% partialdef %}` / `{% partial %}` e renderização
  `template.html#nome` (usados pelo starter e cobertos por testes).

## Não verificado

- **Playwright e2e** (`tests/e2e/test_smoke.py`): escrito, pulado (`playwright` não instalado).
- **Dockerfile**: build não feito (sem daemon Docker). As tags `ghcr.io/astral-sh/uv:0.13` e
  `node:24-slim` são de memória. O gunicorn não foi iniciado (Windows).
- **Workflow do GitHub Actions**: não rodou no GitHub; as versões `actions/checkout@v5` e
  `astral-sh/setup-uv@v7` são de memória.
- **Ramo do S3** (opções de `storages.backends.s3.S3Storage`): não instalado nem rodado.
- **Cache Redis**: só o mapeamento do backend foi conferido; nenhum servidor Redis foi usado.
- **Limite de login atrás de proxy**: testado só com o `REMOTE_ADDR` do test client.
- **Procedimento de user model tardio** em migration.md: caminho conhecido na comunidade, não
  ensaiado para este blueprint.
- **Bibliotecas citadas** e não instaladas: django-allauth (65.x, PyPI lista Django 6.1),
  djangorestframework-simplejwt, drf-spectacular, django-cors-headers, django-axes,
  django-otp, python-json-logger, django-cotton (2.9.0 no PyPI, não testado), Celery 5.7,
  Django-Q2 1.11, django-tenants, uvicorn-worker, `@alpinejs/csp`.
- Os comportamentos do htmx citados (sem swap em 4xx/5xx no htmx 2, `includeIndicatorStyles`)
  vêm da documentação do htmx de memória, não relida; nenhum navegador foi rodado.

## Outras versões

- **Django 5.2 LTS**: sem `django.tasks` (use o backport `django-tasks`, mesma API), sem
  partials nativos (pacote `django-template-partials`), sem CSP nativa (`django-csp`), e
  settings `EMAIL_*` em vez de `MAILERS`. O resto vale.
- **Django 6.0**: tudo, menos `MAILERS` (use `EMAIL_*`) e fetch modes.
- **Python 3.12**: funciona com Django 6.x; mude o `requires-python` e o `target-version`
  do ruff.
- **pip em vez de uv**: não precisa de `pip install -e .` (`package = false`); exporte com
  `uv export --no-hashes > requirements.txt` ou liste as dependências do `pyproject.toml`.
