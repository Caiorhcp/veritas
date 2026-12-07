# Inventory by stack

Part of `veritas-en:lgpd-audit`, Phase 1. Goal: a list of every place personal data is
defined, received, stored, derived, logged, exported or sent to a third party.
The searches below are a starting net, not the finish line: field names lie
(`notes`, `metadata`, `payload`, `extra` often hold personal data), so read the
models, not only the grep hits.

Commands use ripgrep (`rg`). Without it, use your agent's search tool with the
same patterns.

## 1. The name net (every stack)

```bash
# Field and variable names that usually carry personal data (PT and EN)
rg -n -i -e '\b(cpf|cnpj|rg|cnh|pis|passaporte|passport|ssn|tax_?id)\b' \
  -e '\b(e_?mail|phone|telefone|celular|whats(app)?|mobile)\b' \
  -e '\b(nome|name|full_?name|first_?name|last_?name|mae|mother|pai|father)\b' \
  -e '\b(birth|nascimento|data_?nasc|dob|idade|age|genero|gender|sexo)\b' \
  -e '\b(endereco|address|cep|zip|logradouro|bairro|cidade|lat(itude)?|lng|lon(gitude)?|geo)\b' \
  -e '\b(ip_?address|ip|user_?agent|device_?id|push_?token|fcm|apns|idfa|gaid)\b' \
  -e '\b(saude|health|diagn|cid10|exame|prescri|alerg|biometr|face|fingerprint|digital)\b' \
  -e '\b(religi|etnia|race|raca|sindic|union|politic|orienta)\b' \
  -e '\b(cart(a|ã)o|card|pan|cvv|iban|agencia|conta_?banc|pix|chave_?pix|salario|salary|renda|income)\b' \
  -e '\b(password|senha|token|secret|otp|session|refresh)\b' \
  --glob '!**/node_modules/**' --glob '!**/dist/**' --glob '!**/.next/**' --glob '!**/*.lock'
```

Then list the **children signal**: `menor|crianca|child|kid|minor|responsavel|guardian|escola|school|aluno|student`. A hit means art. 14 applies until proven otherwise.

## 2. Storage definitions per stack

| Stack | Where the schema lives | Search |
|---|---|---|
| Django | `*/models.py`, `*/migrations/*.py` | `rg -n "models\.(CharField|EmailField|TextField|JSONField|GenericIPAddressField|DateField|FileField|ImageField)" --glob '**/models.py'` |
| Django REST | `*/serializers.py` | `rg -n "fields\s*=\s*['\"]__all__['\"]"` (every column exposed) and `exclude =` |
| Prisma (NestJS, Next.js) | `prisma/schema.prisma`, `prisma/migrations/*/migration.sql` | read every `model` block; `rg -n "Json|String" prisma/schema.prisma` |
| TypeORM (NestJS) | `*.entity.ts`, `src/migrations/*.ts` | `rg -n "@Column|@Entity" --glob '*.entity.ts'` |
| Drizzle (Hono, Next.js) | `src/db/schema*.ts`, `drizzle/*.sql` | `rg -n "pgTable|sqliteTable|mysqlTable" -A 30` |
| Raw SQL | `*.sql`, migration folders | `rg -n -i "create table|alter table .* add column"` |
| Object storage | upload handlers | `rg -n -i "putObject|upload|S3Client|@vercel/blob|supabase\.storage|cloudinary|FileField"` |

For each table: list personal columns, JSON columns (open them and see what the
code writes into them), and file columns (the file is personal data too).

## 3. Where data comes in

| Stack | Input surface | Search |
|---|---|---|
| Django | forms, DRF serializers, admin | `rg -n "class .*\((forms\.|serializers\.|admin\.ModelAdmin)"` |
| NestJS | DTOs with class-validator | `rg -n "@Is(Email|String|PhoneNumber|Date|Optional)" --glob '*.dto.ts'` |
| Next.js | Server Actions, Route Handlers, zod schemas | `rg -n "'use server'|export async function (GET|POST|PUT|PATCH|DELETE)|z\.object"` |
| Vite (React) | forms (React Hook Form + zod), axios services | `rg -n "useForm|z\.object|axios\.(post|put|patch)"` |
| React Native | forms, device APIs | `rg -n "expo-location|expo-contacts|expo-camera|expo-image-picker|react-native-permissions|getContactsAsync|getCurrentPositionAsync"` |
| Hono | validators | `rg -n "zValidator|c\.req\.(json|parseBody|query|param)"` |

## 4. Where data rests on the client

| Stack | Search | Why it matters |
|---|---|---|
| Vite, Next.js | `rg -n "localStorage|sessionStorage|indexedDB|document\.cookie"` | readable by any script on the page, including third-party tags |
| React Native | `rg -n "AsyncStorage|MMKV|SecureStore|Keychain|EncryptedStorage"` | AsyncStorage/MMKV are unencrypted by default; tokens and personal data belong in SecureStore/Keychain |
| Next.js | `rg -n "cookies\(\)\.set|NextResponse.*cookies"` | check `httpOnly`, `secure`, `sameSite` on session cookies |

## 5. Where data leaks out (logs, errors, URLs)

```bash
# Logging of whole requests, bodies or user objects
rg -n -e 'console\.(log|info|warn|error)\(.*(req|request|body|user|data|payload|dto)' \
      -e 'logger\.(log|info|debug|warn|error)\(.*(req|request|body|user|data|payload|dto)' \
      -e 'logging\.(info|debug|warning|error|exception)\(.*(request|data|user|serializer)' \
      -e 'print\(.*(request|data|user)'
# Personal data in URLs (paths and query strings end up in access logs)
rg -n -i -e '(\?|&)(cpf|email|phone|telefone|nome|name)=' -e '/(cpf|email)/[:{$]'
# Error trackers and their PII switches
rg -n -e 'send_default_pii|sendDefaultPii|beforeSend|before_send' -e 'Sentry\.init|sentry_sdk\.init'
# Django logging config and DEBUG
rg -n "LOGGING\s*=|DEBUG\s*=\s*True" --glob '**/settings*.py'
```

Also check ORM query logging in production (`logging: true` in TypeORM,
`log: ['query']` in Prisma, Django `django.db.backends` at DEBUG level). Whether
parameter values reach the log depends on the ORM and the logging mode (for
example, Prisma's event-based `$on('query')` exposes `params`, and a handler that
logs them writes personal data). Read the configuration and any query-event
handler before rating it.

## 6. Exports and bulk reads

```bash
rg -n -i -e 'text/csv|csv\.writer|csv-stringify|papaparse|json2csv|xlsx|exceljs|openpyxl|reportlab|pdfkit|puppeteer' \
         -e 'export|download|relatorio|report' --glob '!**/node_modules/**'
```

For each export: who can call it, which columns, whether it is logged, whether
the file is stored (and where, for how long).

## 7. Third parties (read the manifests, all of them)

Open `package.json` (every workspace), `requirements*.txt` / `pyproject.toml`,
`app.json` / `app.config.*` (Expo plugins), `Podfile`, `build.gradle`, and the
`<head>` of layouts and `index.html` for tag snippets. Flag at least:

| Kind | Typical packages or snippets |
|---|---|
| Analytics / product | `@vercel/analytics`, `posthog-js`, `mixpanel`, `@amplitude/*`, `@segment/*`, `react-ga4`, `gtag`, `@react-native-firebase/analytics` |
| Session replay / heatmaps | `hotjar`, `clarity`, `logrocket`, `fullstory`, PostHog recordings |
| Ads pixels | Meta Pixel (`fbq`), Google Ads, TikTok pixel, LinkedIn insight |
| Error / APM | `@sentry/*`, `sentry-sdk`, `dd-trace`, `newrelic`, `bugsnag` |
| Messaging | `resend`, `@sendgrid/*`, `nodemailer` (which SMTP?), `twilio`, `onesignal`, `expo-notifications`, Firebase Messaging |
| Payments | `stripe`, `mercadopago`, `pagarme`, `asaas` |
| Storage / DB as a service | `@aws-sdk/*`, `@vercel/blob`, `@supabase/*`, `firebase`, `cloudinary`, `uploadthing` |
| AI providers | `openai`, `@anthropic-ai/sdk`, `@google/generative-ai`, `ai` (check which provider), `langchain` |
| Support / chat | `intercom`, `crisp`, `zendesk`, `tawk` |
| Auth | `next-auth`/`auth.js`, `better-auth`, `@clerk/*`, `firebase/auth`, `@auth0/*` |

Each one becomes a row in the third-party table
([`third-parties-and-transfers.md`](third-parties-and-transfers.md)) with what the
code sends it: read the call sites (`identify(`, `track(`, `setUser(`,
`setUserProperties(`, `sendEmail(`, prompts sent to LLMs).

## 8. Derived and inferred data

Personal data the code *creates*: scores, risk flags, segments, recommendation
profiles, LLM summaries of user content, geolocation from IP. These are personal
data too, and profiling may trigger art. 20 (review of automated decisions).

## Inventory output

Hand Phase 2 a flat list, one line per hit you confirmed by reading:

```
cpf | personal | prisma/schema.prisma:42 (Customer.cpf) | input: src/app/checkout/actions.ts:17 | out: none found
email | personal | Customer.email | out: posthog identify (src/lib/analytics.ts:9), resend (src/lib/mail.ts:22)
```
