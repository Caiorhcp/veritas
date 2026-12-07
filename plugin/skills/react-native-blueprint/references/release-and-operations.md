# Release e operação

## Builds, updates e runtime versions

Um app publicado tem duas camadas: a **camada nativa** dentro do binário (passa por revisão da
loja) e a **camada de JS e assets**, que o EAS Update consegue trocar. `runtimeVersion` é o
contrato entre as duas.

| Política | A runtime version muda quando | Use quando |
| -------- | ----------------------------- | ---------- |
| `fingerprint` (starter) | muda qualquer coisa que afete o código nativo (dependência com código nativo, config plugin, campo nativo do app config) | padrão: torna update incompatível muito improvável |
| `appVersion` | você sobe a `version` | o time sobe a versão com disciplina em toda mudança nativa |
| string própria | você edita | controle manual total |

Consequência do `fingerprint`: upgrade de SDK ou módulo nativo novo exige build novo na loja
antes de qualquer update chegar aos usuários; mudança só de JS sai como update. Antes de
publicar: `npx expo-updates fingerprint:generate` localmente, ou compare com o último build no EAS.

## Perfis, canais e ambientes

`eas.json` (starter): `development` (dev client, interno), `preview` (testadores internos),
`production` (lojas, `autoIncrement` com `appVersionSource: "remote"`). Cada perfil define
`environment` (quais variáveis do EAS recebe), `channel` (quais updates recebe) e `APP_VARIANT`
(bundle id e nome no app.config.ts), então as três variantes instalam lado a lado.

Variáveis de ambiente:

- `eas env:set --name EXPO_PUBLIC_API_URL --value … --environment production --visibility plaintext`.
- `eas env:pull --environment development` grava o `.env.local` para trabalhar localmente.
- `eas update --environment production`: o update precisa da flag para embutir os mesmos valores do build.
- Visibilidade `secret` serve para valores de build (um `NPM_TOKEN`); tudo que vai embutido no
  bundle é público, qualquer que seja a visibilidade.

## Comandos de release

```sh
eas build --profile production --platform all
eas submit --profile production --platform all        # ou: eas build ... --auto-submit
eas update --channel production --environment production --message "fix: …"
```

Rollout e rollback (confira as flags na documentação atual do EAS): publique para uma
porcentagem primeiro, acompanhe sessões sem crash e a taxa de erro por id de update, depois
aumente; volte atrás republicando o update anterior ou com o comando de rollback. Mantenha um
build de preview na runtime de produção para testar updates antes de promover.

## CI (`ci.yml` do starter)

- Todo PR: `npm ci`, lint, typecheck, Jest, `expo-doctor`, `expo export` (prova o bundle).
- Push na main: build de preview no EAS (`--no-wait`) e um update no canal `preview`.
- Builds e submits de produção saem de uma tag ou manualmente; uma pessoa aprova o envio às lojas.
- `EXPO_TOKEN` (access token de uma conta robô) é o único segredo que a CI precisa.
- EAS Workflows (`.eas/workflows/*.yml`) é a alternativa que roda nos runners do Expo e pode
  pular builds quando o fingerprint não mudou; o e2e com Maestro também roda lá.

## Relatório de erros

O starter manda tudo por `services/error-reporting.ts`: `ErrorBoundary` da rota e os caches de
query e mutation (só 5xx e erros de parse). Para ligar o Sentry:

1. `npx expo install @sentry/react-native`, adicione o config plugin dele no app.config.ts.
2. `Sentry.init({ dsn, environment: APP_VARIANT, release, dist })` no topo do layout raiz;
   envolva o export raiz com `Sentry.wrap`.
3. Marque os eventos com `Updates.updateId` e `Updates.runtimeVersion` (do `expo-updates`) para
   saber qual update OTA causou um crash.
4. Envie source maps dos builds e dos updates (o SDK documenta os hooks do EAS).
5. `beforeSend` remove tokens, e-mails e valores de formulário. O DSN é público por natureza; não é segredo.

## Checklist das lojas

Apple App Store:

- [ ] Bundle id, versão, número de build (auto-incrementado), ícones, splash, capturas por classe de aparelho.
- [ ] Rótulos de privacidade (privacy nutrition labels) batem com o que o app e seus SDKs
      coletam (analytics, relatório de crash, push token, contato).
- [ ] Privacy manifest: APIs com motivo obrigatório declaradas (os módulos Expo trazem os seus;
      SDKs de terceiros também precisam; os seus vão em `ios.privacyManifests`).
- [ ] Toda permissão tem um texto que diz por quê, no idioma do app (`NSCameraUsageDescription`
      etc., definidos pelo config plugin de cada módulo).
- [ ] Prompt de App Tracking Transparency só se você rastreia entre apps.
- [ ] Exclusão de conta dentro do app, se dá para criar conta no app.
- [ ] Sign in with Apple, se houver outros logins sociais de terceiros.
- [ ] Conformidade de exportação: `ios.config.usesNonExemptEncryption: false` quando só há HTTPS.
- [ ] Conta de demonstração e notas para o revisor.

Google Play:

- [ ] Application id, `versionCode` auto-incrementado, target API level dentro da exigência atual do Play.
- [ ] Formulário de segurança dos dados (data safety) bate com os SDKs do build.
- [ ] Só as permissões que você usa (confira o manifest mesclado depois de `npx expo prebuild`);
      localização em segundo plano, SMS e similares pedem declaração.
- [ ] Permissão de notificação pedida em tempo de execução (Android 13+), com um canal por tipo.
- [ ] Link de exclusão de conta (no app e na web).
- [ ] Primeira versão na trilha interna; o primeiro upload de um app novo pode precisar ser manual.

Nas duas: URL da política de privacidade, contato de suporte, questionário de classificação
etária, conteúdo coerente com a ficha, e sessões sem crash acima do seu limite no build de preview.
