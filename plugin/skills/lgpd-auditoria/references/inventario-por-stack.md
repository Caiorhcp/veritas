# Inventário por stack

Parte da `veritas:lgpd-auditoria`, Fase 1. Objetivo: a lista de todo lugar onde dado
pessoal é definido, recebido, guardado, derivado, logado, exportado ou mandado a
terceiro. As buscas abaixo são a rede inicial, não a linha de chegada: nome de
campo engana (`obs`, `metadata`, `payload`, `extra` costumam guardar dado
pessoal), então leia os models, não só o resultado do grep.

Os comandos usam ripgrep (`rg`). Sem ele, use a busca do seu agente com os mesmos
padrões.

## 1. A rede de nomes (qualquer stack)

```bash
# Nomes de campo e variável que costumam carregar dado pessoal (PT e EN)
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

Depois, o **sinal de criança**: `menor|crianca|child|kid|minor|responsavel|guardian|escola|school|aluno|student`.
Achou? O art. 14 vale até prova em contrário.

## 2. Onde o dado é definido, por stack

| Stack | Onde mora o schema | Busca |
|---|---|---|
| Django | `*/models.py`, `*/migrations/*.py` | `rg -n "models\.(CharField|EmailField|TextField|JSONField|GenericIPAddressField|DateField|FileField|ImageField)" --glob '**/models.py'` |
| Django REST | `*/serializers.py` | `rg -n "fields\s*=\s*['\"]__all__['\"]"` (todas as colunas expostas) e `exclude =` |
| Prisma (NestJS, Next.js) | `prisma/schema.prisma`, `prisma/migrations/*/migration.sql` | leia cada bloco `model`; `rg -n "Json|String" prisma/schema.prisma` |
| TypeORM (NestJS) | `*.entity.ts`, `src/migrations/*.ts` | `rg -n "@Column|@Entity" --glob '*.entity.ts'` |
| Drizzle (Hono, Next.js) | `src/db/schema*.ts`, `drizzle/*.sql` | `rg -n "pgTable|sqliteTable|mysqlTable" -A 30` |
| SQL puro | `*.sql`, pastas de migration | `rg -n -i "create table|alter table .* add column"` |
| Storage de arquivos | handlers de upload | `rg -n -i "putObject|upload|S3Client|@vercel/blob|supabase\.storage|cloudinary|FileField"` |

Para cada tabela: colunas pessoais, colunas JSON (abra e veja o que o código grava
nelas) e colunas de arquivo (o arquivo também é dado pessoal).

## 3. Por onde o dado entra

| Stack | Entrada | Busca |
|---|---|---|
| Django | forms, serializers DRF, admin | `rg -n "class .*\((forms\.|serializers\.|admin\.ModelAdmin)"` |
| NestJS | DTOs com class-validator | `rg -n "@Is(Email|String|PhoneNumber|Date|Optional)" --glob '*.dto.ts'` |
| Next.js | Server Actions, Route Handlers, schemas zod | `rg -n "'use server'|export async function (GET|POST|PUT|PATCH|DELETE)|z\.object"` |
| Vite (React) | formulários (React Hook Form + zod), services axios | `rg -n "useForm|z\.object|axios\.(post|put|patch)"` |
| React Native | formulários, APIs do aparelho | `rg -n "expo-location|expo-contacts|expo-camera|expo-image-picker|react-native-permissions|getContactsAsync|getCurrentPositionAsync"` |
| Hono | validators | `rg -n "zValidator|c\.req\.(json|parseBody|query|param)"` |

## 4. Onde o dado fica no cliente

| Stack | Busca | Por que importa |
|---|---|---|
| Vite, Next.js | `rg -n "localStorage|sessionStorage|indexedDB|document\.cookie"` | qualquer script da página lê, inclusive tag de terceiro |
| React Native | `rg -n "AsyncStorage|MMKV|SecureStore|Keychain|EncryptedStorage"` | AsyncStorage e MMKV não são criptografados por padrão; token e dado pessoal vão em SecureStore/Keychain |
| Next.js | `rg -n "cookies\(\)\.set|NextResponse.*cookies"` | confira `httpOnly`, `secure`, `sameSite` no cookie de sessão |

## 5. Por onde o dado vaza (log, erro, URL)

```bash
# Log de requisição inteira, corpo ou objeto de usuário
rg -n -e 'console\.(log|info|warn|error)\(.*(req|request|body|user|data|payload|dto)' \
      -e 'logger\.(log|info|debug|warn|error)\(.*(req|request|body|user|data|payload|dto)' \
      -e 'logging\.(info|debug|warning|error|exception)\(.*(request|data|user|serializer)' \
      -e 'print\(.*(request|data|user)'
# Dado pessoal em URL (path e query string vão para log de acesso)
rg -n -i -e '(\?|&)(cpf|email|phone|telefone|nome|name)=' -e '/(cpf|email)/[:{$]'
# Rastreadores de erro e a chave de PII
rg -n -e 'send_default_pii|sendDefaultPii|beforeSend|before_send' -e 'Sentry\.init|sentry_sdk\.init'
# Config de logging e DEBUG no Django
rg -n "LOGGING\s*=|DEBUG\s*=\s*True" --glob '**/settings*.py'
```

Confira também o log de query do ORM em produção (`logging: true` no TypeORM,
`log: ['query']` no Prisma, logger `django.db.backends` em DEBUG). Se os valores
dos parâmetros chegam ao log depende do ORM e do modo de log (no Prisma, o
`$on('query')` por evento expõe `params`, e um handler que os loga grava dado
pessoal). Leia a configuração e qualquer handler de query antes de classificar.

## 6. Exportações e leitura em massa

```bash
rg -n -i -e 'text/csv|csv\.writer|csv-stringify|papaparse|json2csv|xlsx|exceljs|openpyxl|reportlab|pdfkit|puppeteer' \
         -e 'export|download|relatorio|report' --glob '!**/node_modules/**'
```

Para cada exportação: quem pode chamar, quais colunas, se fica registrada, se o
arquivo é guardado (onde, por quanto tempo).

## 7. Terceiros (leia todos os manifestos)

Abra `package.json` (todo workspace), `requirements*.txt` / `pyproject.toml`,
`app.json` / `app.config.*` (plugins do Expo), `Podfile`, `build.gradle`, e o
`<head>` dos layouts e do `index.html` atrás de snippets de tag. Marque pelo menos:

| Tipo | Pacotes ou snippets comuns |
|---|---|
| Analytics de produto | `@vercel/analytics`, `posthog-js`, `mixpanel`, `@amplitude/*`, `@segment/*`, `react-ga4`, `gtag`, `@react-native-firebase/analytics` |
| Gravação de sessão / mapa de calor | `hotjar`, `clarity`, `logrocket`, `fullstory`, gravações do PostHog |
| Pixel de anúncio | Meta Pixel (`fbq`), Google Ads, pixel do TikTok, LinkedIn Insight |
| Erro / APM | `@sentry/*`, `sentry-sdk`, `dd-trace`, `newrelic`, `bugsnag` |
| Mensagens | `resend`, `@sendgrid/*`, `nodemailer` (qual SMTP?), `twilio`, `onesignal`, `expo-notifications`, Firebase Messaging |
| Pagamento | `stripe`, `mercadopago`, `pagarme`, `asaas` |
| Storage / banco como serviço | `@aws-sdk/*`, `@vercel/blob`, `@supabase/*`, `firebase`, `cloudinary`, `uploadthing` |
| Provedores de IA | `openai`, `@anthropic-ai/sdk`, `@google/generative-ai`, `ai` (qual provedor?), `langchain` |
| Suporte / chat | `intercom`, `crisp`, `zendesk`, `tawk` |
| Autenticação | `next-auth`/`auth.js`, `better-auth`, `@clerk/*`, `firebase/auth`, `@auth0/*` |

Cada um vira linha na tabela de terceiros
([`terceiros-e-transferencia.md`](terceiros-e-transferencia.md)) com o que o
código manda: leia as chamadas (`identify(`, `track(`, `setUser(`,
`setUserProperties(`, `sendEmail(`, prompts enviados a LLM).

## 8. Dado derivado ou inferido

Dado pessoal que o código *cria*: score, marcação de risco, segmento, perfil de
recomendação, resumo por IA do conteúdo do usuário, localização a partir do IP.
Também é dado pessoal, e perfilamento pode acionar o art. 20 (revisão de decisão
automatizada).

## Saída do inventário

Entregue à Fase 2 uma lista plana, uma linha por achado confirmado na leitura:

```
cpf | pessoal | prisma/schema.prisma:42 (Cliente.cpf) | entrada: src/app/checkout/actions.ts:17 | saída: nenhuma achada
email | pessoal | Cliente.email | saída: posthog identify (src/lib/analytics.ts:9), resend (src/lib/mail.ts:22)
```
