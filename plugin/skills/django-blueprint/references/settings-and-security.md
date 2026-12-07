# Settings e segurança

## Um módulo de settings, guiado pelo ambiente

- `config/settings.py` lê todo valor específico de ambiente com `django-environ`. Dev e
  prod diferem só no ambiente; não existe `settings/prod.py` para sair do compasso.
- Valores obrigatórios (`DJANGO_SECRET_KEY`, `DATABASE_URL`) não têm default, então a falta
  de um derruba o import com o nome da variável. Os defaults são o valor **seguro para
  produção** (`DEBUG=False`, redirecionamento para HTTPS ligado); o `.env.example` os inverte
  para desenvolvimento.
- Valide o que o ambiente não tipa: o starter levanta `ImproperlyConfigured` para chave
  secreta com menos de 50 caracteres ou começando com `django-insecure` quando o `DEBUG`
  está desligado.
- Leia o `.env` só se ele existir; variáveis de ambiente reais vencem. Container recebe o
  ambiente da plataforma, nunca um `.env` embutido na imagem.
- Testes sobrescrevem por teste com a fixture `settings` do pytest-django, não com um
  terceiro arquivo de settings.

| Variável | Default | Observação |
| -------- | ------- | ---------- |
| `DJANGO_DEBUG` | false | |
| `DJANGO_SECRET_KEY` | obrigatória | 50+ caracteres aleatórios em produção |
| `DATABASE_URL` | obrigatória | `postgres://user:pass@host:5432/db` |
| `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS` | hosts de dev / vazio | as origens incluem o esquema |
| `DJANGO_ADMIN_URL` | `admin/` | use um caminho pouco óbvio em produção |
| `CACHE_URL` | `locmemcache://` | `redis://…` vira o `RedisCache` nativo do Django |
| `TASKS_BACKEND` | `django_tasks_db.DatabaseBackend` | dev usa o backend imediato |
| `EMAIL_URL` | `consolemail://` | `smtp+tls://user:pass@host:587`, mapeado para `MAILERS` |
| `AWS_STORAGE_BUCKET_NAME` | vazio | liga a media no S3 (instale o extra `s3`) |

## E-mail no Django 6.1

`EMAIL_BACKEND`, `EMAIL_HOST` e companhia foram descontinuados no 6.1 em favor de `MAILERS`
(um dict como o `DATABASES`, com `BACKEND` e `OPTIONS`). O starter interpreta o `EMAIL_URL`
com o django-environ e mapeia host, porta, usuário, senha, `use_tls`/`use_ssl` para
`MAILERS["default"]["OPTIONS"]`. No Django 5.2 ou 6.0, use os settings antigos direto
(`vars().update(env.email_url(...))`).

## O checklist do `check --deploy`

Rode com o ambiente de produção: `python manage.py check --deploy --fail-level WARNING`. O
starter passa sem avisos porque define:

- `DEBUG=False`, `SECRET_KEY` forte, `ALLOWED_HOSTS` explícito.
- `SECURE_SSL_REDIRECT`, `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")`
  (só é correto atrás de um proxy que sobrescreve esse cabeçalho; toda PaaS e todo load
  balancer na frente do app deveria fazer isso), `SECURE_REDIRECT_EXEMPT` para `/health/`.
- `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`.
- HSTS: 30 dias com subdomínios. Suba para um ano quando estabilizar. `SECURE_HSTS_PRELOAD`
  é opcional e o W021 fica silenciado só enquanto ele está desligado.
- `X_FRAME_OPTIONS = "DENY"` e CSP `frame-ancestors 'none'`.

## Content Security Policy (Django 6.0+)

`django.middleware.csp.ContentSecurityPolicyMiddleware` + `SECURE_CSP` com as constantes de
`django.utils.csp.CSP`. Com `CSP.NONCE` em `script-src` e o context processor
`django.template.context_processors.csp`, os templates escrevem
`<script nonce="{{ csp_nonce }}">`; o Django 6.1 também oferece a tag `csp_nonce_attr`. Regras:

- Nada de handler inline (`onclick=`), nada de `hx-on`, nada de URL `javascript:`.
- O build padrão do Alpine avalia strings e exige `'unsafe-eval'`; use o build CSP
  (`@alpinejs/csp`) ou deixe o Alpine de fora, como faz o starter.
- Num site existente, comece com `SECURE_CSP_REPORT_ONLY`, leia os relatórios e só depois
  passe a bloquear.

## Limite de login e o IP do cliente

O starter conta logins com falha por `REMOTE_ADDR` no cache. Atrás de proxy, `REMOTE_ADDR` é
o proxy, a menos que o servidor o preencha a partir do cabeçalho encaminhado confiável
(`--forwarded-allow-ips` do gunicorn, ou um middleware que confia em exatamente um salto).
Nunca pegue o primeiro valor do `X-Forwarded-For` às cegas: o cliente pode forjá-lo. Para
bloqueio de conta, limite por usuário e auditoria, use `django-axes`.

## Blindagem do admin

- `DJANGO_ADMIN_URL` pouco óbvio; conta staff só para quem precisa; 2FA via MFA do allauth
  ou `django-otp` quando o admin enxerga dado pessoal.
- O `ModelAdmin` delega escrita aos services (sobrescreva `save_model` só para chamar um).
- `raw_id_fields`/`autocomplete_fields` para chaves estrangeiras de tabelas grandes;
  `list_select_related` para evitar N+1 na listagem.

## Logs

Só stdout, um registro por linha, nível vindo de `LOG_LEVEL`. Registre ids, nunca e-mails,
tokens ou corpo de requisição. Para linhas em JSON, troque o formatter (por exemplo
`python-json-logger`) sem mexer nas chamadas. Erros em produção: mande para o seu
rastreador de erros pela integração Django dele, em vez de e-mail para `ADMINS`.

## Cache

`CACHE_URL=redis://…` em produção (também sustenta o limite de login e os throttles do DRF
entre processos; o locmem é por processo). Faça cache do resultado de selectors com chaves
explícitas e timeouts curtos; o cache por view raramente serve para páginas com usuário
logado.
