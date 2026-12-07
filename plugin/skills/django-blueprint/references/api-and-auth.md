# API e autenticação

## DRF como segundo transporte

- As views da API chamam os mesmos selectors e services das views HTML. Um serializer valida
  formato (`ProjectIn`) ou renderiza saída (`ProjectOut`); nunca consulta outras tabelas e
  nunca grava por `serializer.save()` quando um service é dono da escrita.
- Padrões no `REST_FRAMEWORK`: `IsAuthenticated`, `LimitOffsetPagination` com `PAGE_SIZE`,
  `UserRateThrottle`, só o renderer JSON (a API navegável só com `DEBUG`).
- Erros: o formato do próprio DRF para validação (400) e auth (401/403); `DomainError` →
  `{"error": {"code": "...", "message": "..."}}` com o status da classe (409 para conflito)
  via `apps.core.api.exception_handler`. Documente os códigos; o cliente decide pelo `code`.
- Endpoints de objeto usam `get_queryset()` → selector, então id alheio é 404.
- Versione só quando uma mudança incompatível for ao ar: rotas `/api/v2/` ao lado da v1,
  nunca mudança silenciosa em campos da v1.
- OpenAPI: o `drf-spectacular` gera o schema a partir dos serializers; adicione quando um
  cliente de fora do time consumir a API, e faça a CI falhar se o schema divergir.

## Auth nativa ou allauth

| Necessidade | Use |
| ----------- | --- |
| e-mail + senha, recuperação de senha, admin | views nativas do `django.contrib.auth` (o starter) |
| verificar e-mail antes do primeiro login | allauth |
| login social (Google, GitHub, Apple) | `socialaccount` do allauth |
| MFA / TOTP / WebAuthn para usuários | MFA do allauth |
| SSO corporativo (SAML, OIDC por cliente) | allauth (SAML/OIDC) ou um provedor de identidade hospedado |

Adicionar o allauth depois é barato quando o user model customizado existe desde o primeiro
dia: instale, troque o `LOGIN_URL`, rode as migrations. Mantenha os services
(`register_user`) e chame-os a partir de signals ou adapters do allauth, não o contrário.

Recuperação de senha com as views nativas: `PasswordResetView` + `PasswordResetConfirmView`;
o token é de uso único e expira com `PASSWORD_RESET_TIMEOUT`. Em produção, o e-mail de
recuperação passa pela fila de tarefas (sobrescreva o `send_mail` do form para enfileirar).

## Sessão ou JWT

| Cliente | Auth |
| ------- | ---- |
| templates + HTMX, ou uma SPA no mesmo site | cookie de sessão + CSRF (`SessionAuthentication`) |
| SPA em outro site | prefira trazê-la para o mesmo site (subdomínio + `CSRF_TRUSTED_ORIGINS`, `SESSION_COOKIE_DOMAIN`); JWT só se for impossível |
| app mobile, CLI, integração de terceiro | access token curto + refresh rotativo (`djangorestframework-simplejwt`), ou `TokenAuthentication` do DRF para chaves entre servidores |

A auth por sessão do DRF exige CSRF em requisições autenticadas que alteram dados: a SPA lê
o cookie `csrftoken` e manda `X-CSRFToken`. O teste `test_session_auth_enforces_csrf` do
starter prova que está ligado.

Settings do SimpleJWT para definir de propósito: `ACCESS_TOKEN_LIFETIME` (5 a 15 min),
`ROTATE_REFRESH_TOKENS=True` + `BLACKLIST_AFTER_ROTATION=True` (exige o app de blacklist),
chave de assinatura separada da `SECRET_KEY`. Guarde o refresh token no armazenamento seguro
da plataforma, nunca no `localStorage` do navegador.

## CORS

Só quando um cliente de navegador mora em outra origem: `django-cors-headers` com uma lista
explícita em `CORS_ALLOWED_ORIGINS`. Nunca `CORS_ALLOW_ALL_ORIGINS` junto com credenciais.

## Limites de requisição

- Login: o contador por IP no cache do starter (veja settings-and-security.md sobre o proxy),
  ou `django-axes` para bloqueio e auditoria.
- API: throttles do DRF (`UserRateThrottle`, `ScopedRateThrottle` por view nos endpoints
  caros). Eles precisam de cache compartilhado (Redis) para contar entre processos.
