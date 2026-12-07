# API and auth

## DRF as a second transport

- API views call the same selectors and services as HTML views. A serializer validates
  shape (`ProjectIn`) or renders output (`ProjectOut`); it never queries other tables and
  never saves through `serializer.save()` when a service owns the write.
- Defaults in `REST_FRAMEWORK`: `IsAuthenticated`, `LimitOffsetPagination` with `PAGE_SIZE`,
  `UserRateThrottle`, JSON renderer only (browsable API only when `DEBUG`).
- Errors: DRF's own shape for validation (400) and auth (401/403); `DomainError` →
  `{"error": {"code": "...", "message": "..."}}` with the class's status (409 for conflicts)
  via `apps.core.api.exception_handler`. Document the codes; clients switch on `code`.
- Object endpoints use `get_queryset()` → selector, so a foreign id is 404.
- Version only when a breaking change ships: `/api/v2/` routes next to v1, never silent
  changes to v1 fields.
- OpenAPI: `drf-spectacular` generates the schema from serializers; add it when a client
  outside the team consumes the API, and fail CI on schema drift.

## Built-in auth or allauth

| Need | Use |
| ---- | --- |
| email + password, password reset, admin | built-in `django.contrib.auth` views (the starter) |
| email verification before first login | allauth |
| social login (Google, GitHub, Apple) | allauth `socialaccount` |
| MFA / TOTP / WebAuthn for users | allauth MFA |
| enterprise SSO (SAML, OIDC per customer) | allauth (SAML/OIDC) or a hosted identity provider |

Adding allauth later is cheap when the custom user model exists from day one: install it,
switch `LOGIN_URL`, migrate. Keep the services (`register_user`) and call them from allauth
signals or adapters, not the other way round.

Password reset with built-in views: `PasswordResetView` + `PasswordResetConfirmView`; the
token is single-use and expires with `PASSWORD_RESET_TIMEOUT`. Reset emails go through the
task queue in production (subclass the form's `send_mail` to enqueue).

## Session or JWT

| Client | Auth |
| ------ | ---- |
| templates + HTMX, or a SPA on the same site | session cookie + CSRF (`SessionAuthentication`) |
| SPA on another site | prefer moving it under the same site (subdomain + `CSRF_TRUSTED_ORIGINS`, `SESSION_COOKIE_DOMAIN`); JWT only if impossible |
| mobile app, CLI, third-party integration | short-lived access token + rotating refresh (`djangorestframework-simplejwt`), or DRF `TokenAuthentication` for server-to-server keys |

Session auth in DRF enforces CSRF for authenticated unsafe requests: the SPA reads the
`csrftoken` cookie and sends `X-CSRFToken`. The starter's test
`test_session_auth_enforces_csrf` proves it is on.

SimpleJWT settings to set on purpose: `ACCESS_TOKEN_LIFETIME` (5-15 min),
`ROTATE_REFRESH_TOKENS=True` + `BLACKLIST_AFTER_ROTATION=True` (needs the blacklist app),
signing key separate from `SECRET_KEY`. Store refresh tokens in the platform's secure
storage, never `localStorage` in a browser.

## CORS

Only when a browser client lives on another origin: `django-cors-headers` with an explicit
`CORS_ALLOWED_ORIGINS` list. Never `CORS_ALLOW_ALL_ORIGINS` together with credentials.

## Rate limits

- Login: the starter's cache counter per IP (see settings-and-security.md for the proxy
  caveat), or `django-axes` for lockouts and audit.
- API: DRF throttles (`UserRateThrottle`, `ScopedRateThrottle` per view for expensive
  endpoints). They need a shared cache (Redis) to count across processes.
