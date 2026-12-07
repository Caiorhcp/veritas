# Acme (starter Django)

Django 6.1 · Postgres · templates renderizados no servidor com HTMX e Tailwind v4 · uma API
DRF sobre os mesmos services · Django Tasks com worker no banco.

## Rodar

```bash
cp .env.example .env              # aponte o DATABASE_URL para o seu Postgres local
uv sync                           # Python 3.13 + dependências do uv.lock
npm install && npm run build      # static/css/app.css e static/vendor/htmx.min.js
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

`npm run dev` refaz o CSS a cada salvamento. Com `TASKS_BACKEND` no backend imediato (o
padrão do `.env.example`), as tarefas rodam na hora; para testar a fila de verdade, apague
essa linha e rode `uv run python manage.py db_worker` num segundo terminal.

## Scripts

| Comando | O que faz |
| ------- | --------- |
| `uv run pytest` | testes de unidade + integração no Postgres (sem e2e) |
| `uv run pytest -m e2e` | teste de navegador; precisa de `uv sync --group e2e`, `uv run playwright install chromium` e dos assets gerados |
| `uv run ruff check . && uv run ruff format --check .` | lint e formatação |
| `uv run python manage.py makemigrations --check --dry-run` | falha se uma mudança de model não tem migration |
| `uv run python manage.py check --deploy --fail-level WARNING` | checklist de segurança, rodado com ambiente de produção |

## Organização

```
config/            settings (tudo vindo do ambiente), urls, wsgi, asgi
apps/core/         DomainError, handler de exceção do DRF, /health/
apps/accounts/     User com login por e-mail, service de cadastro, login com limite, tarefa de boas-vindas
apps/projects/     models, selectors (leitura), services (escrita), views (HTML + HTMX), api/ (DRF)
templates/         base.html, components/atoms|molecules|organisms, uma pasta por app
assets/css/app.css entrada do Tailwind v4 com os tokens de design
tests/             pytest-django + factory_boy; e2e/ com Playwright
```

## Runbook

- **Deploy**: faça o build do `Dockerfile`; rode `python manage.py migrate --noinput` como
  etapa de release, depois suba o processo web (o padrão da imagem: gunicorn na porta 8000)
  e um processo `python manage.py db_worker`. Variáveis obrigatórias: `DJANGO_SECRET_KEY`,
  `DATABASE_URL`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS`, `DJANGO_ADMIN_URL`,
  `EMAIL_URL`.
- **Health**: `GET /health/` responde `{"status": "ok"}` depois de tocar o banco; fica fora do
  redirecionamento para HTTPS para as sondas internas funcionarem.
- **Logs**: um registro por linha no stdout; log de acesso do gunicorn no stdout. Ajuste
  `LOG_LEVEL`.
- **Rollback**: publique de novo a imagem anterior. As migrations só acrescentam (expandir, e
  contrair num release seguinte), então a imagem anterior ainda roda no schema novo.
- **Trocar a secret key**: ponha a chave nova em `DJANGO_SECRET_KEY` e a antiga em
  `SECRET_KEY_FALLBACKS` (adicione o setting) por um tempo de vida de sessão, depois remova.
- **Primeiro incidente**: confira o `/health/`, a taxa de erro nos logs, a fila do worker (a
  tabela do app `django_tasks_database`), e então o último deploy.
