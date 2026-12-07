# Fatos verificados

Contra o que este blueprint foi checado, como, e o que não foi checado. Quando a documentação
ou os tipos do pacote instalado discordarem deste arquivo, vale o pacote.

## Versões com que o starter foi testado (2026-12-02, Windows 11, Node 24.14, npm 11.9)

| Pacote | Versão | Como foi checado |
| ------ | ------ | ---------------- |
| expo | 58.1.0 | `expo-doctor` 20/20, `expo export` android + web, `expo prebuild --platform android`, `expo config` |
| react-native / react | 0.88.1 / 19.3.0 | typecheck, Jest, export do bundle Hermes |
| expo-router | 58.0.33 | typecheck (`Stack.Protected`, `ErrorBoundaryProps`), export web dividido por rota |
| @tanstack/react-query (+ persist-client, async-storage-persister) | 5.108.4 | typecheck, bundle |
| zod | 4.6.7 | 8 testes pelo cliente de API e pelo schema de login |
| react-hook-form / @hookform/resolvers | 7.92.0 / 7.0.10 | 3 testes de componente |
| zustand | 5.1.0 | typecheck, bundle |
| expo-secure-store, expo-notifications, expo-updates, expo-dev-client, expo-system-ui | linha do SDK 58 | instalados com `npx expo install`, config plugins aplicados no prebuild |
| jest / jest-expo | 30.5 / 58.0.16 | 19 testes passando |
| @testing-library/react-native | 14.1.1 | `await render`, `await fireEvent`, `toBeBusy`, `getByRole(..., { name })` |
| typescript | 6.0.3 (fixado pelo template do SDK 58) | `tsc --noEmit`, strict + `noUncheckedIndexedAccess` |
| eslint / eslint-config-expo | 9.39 / 58.0.4 | `expo lint` (flat config) |

Comandos rodados no starter, todos com saída 0: `npm install`, `npx tsc --noEmit`,
`npx expo lint`, `npx jest --ci` (19 testes), `npx expo-doctor`, `npx expo export --platform
android` (bundle Hermes de 3,6 MB), `npx expo export --platform web`, `npx expo prebuild
--no-install --platform android` (applicationId `com.acme.mobile` com `APP_VARIANT=production`)
e `npx expo config --type public` mostrando `runtimeVersion.policy: fingerprint` e a URL de updates.

## Lido na documentação oficial do Expo (2026-12-02)

- O SDK 58 usa React Native 0.88 e React 19.3, Node mínimo 22.13; Android 7+, iOS 16.4+
  (referência do Expo SDK, tabela de versões).
- O Expo Router é "recomendado para projetos Expo" e vem por padrão no `create-expo-app`; o
  React Navigation é a alternativa (guia de navegação).
- O jest-expo exige Jest 30 a partir do SDK 58; testes de router exigem RNTL 14; o sufixo
  `-test.ts(x)` é reconhecido; a documentação recomenda e2e com Maestro em vez de snapshot de UI
  (guia de testes de unidade).
- Políticas de `runtimeVersion` `appVersion` e `fingerprint`, strings próprias, valores por
  plataforma; o fingerprint muda sempre que as entradas nativas mudam (página de runtime versions).
- Ambientes do EAS `development`, `preview`, `production`; visibilidade plain text, sensitive,
  secret; `environment` nos perfis de build; `eas update --environment`; `eas env:pull`; valor
  do lado do cliente é público qualquer que seja a visibilidade (página de variáveis de ambiente).
- A documentação agora também chama o EAS de "Expo Services" (Expo Build, Expo Update, Expo
  Workflows); a CLI continua `eas`.

## Não verificado

- **Nada em aparelho ou simulador**: o app não foi aberto; navegação, SecureStore, push, deep
  links, VoiceOver/TalkBack, escala de fonte e modo escuro não foram exercitados.
- **Fluxo Maestro** `.maestro/sign-in.yaml`: escrito, nunca rodado (precisa de build e simulador).
- **Nuvem do EAS**: nenhum `eas init`, `eas build`, `eas submit`, `eas update`, rollout ou
  rollback foi rodado (precisa de conta Expo). Os campos `appVersionSource`, `autoIncrement`,
  `channel`, `environment`, `developmentClient` e `submit.*.ascAppId/track` do `eas.json` vêm da
  memória e da página de variáveis de ambiente, sem validação pela CLI. O piso `cli.version`
  (`>= 16.0.0`) é um palpite.
- Nomes dos comandos `eas update:rollback`, `--rollout-percentage` e
  `npx expo-updates fingerprint:generate`: da memória.
- **Workflow do GitHub Actions**: não rodou no GitHub. As versões `actions/checkout@v5`,
  `actions/setup-node@v5` e `expo/expo-github-action@v8` vêm da memória.
- `npx uri-scheme open` para checar deep link: da memória.
- **Prebuild iOS**: não rodou (máquina Windows, sem CocoaPods).
- Se o Jest resolve `@/` sem o `moduleNameMapper` explícito: não testado; o mapper está no starter.
- Passos do Sentry (config plugin, `Sentry.wrap`, envio de source maps de updates): da memória, não instalado.
- Fluxo PKCE do `expo-auth-session`, `expo-apple-authentication`, o trecho `onlineManager` +
  NetInfo, mutations pausadas persistidas: não instalados nem rodados.
- Regras das lojas (Sign in with Apple quando há outros logins sociais, exclusão de conta no
  app, privacy manifests, target API level do Play, data safety): resumos de política da
  memória; confira as diretrizes atuais da Apple e do Google antes de enviar.
- Detalhes do suporte a workspaces no Metro e o acoplamento de versões do NativeWind: não testados aqui.
- `expo-image`, FlashList, Detox: citados como opções, não avaliados.

## Outras versões

- **SDK 57 / RN 0.86**: o mesmo código; Jest 29 + RNTL 13 funcionam para testes fora do router;
  no RNTL 13 o `render` é síncrono (o `await` não atrapalha).
- **SDK 53 a 56**: o `Stack.Protected` chegou no SDK 53; antes disso, redirecione num
  `_layout.tsx` de grupo com `<Redirect href="/sign-in" />`. Os campos `shouldShowBanner`/
  `shouldShowList` do handler de notificação substituíram `shouldShowAlert` nos SDKs recentes.
- **Zod 3**: `z.email()` vira `z.string().email()`, `z.iso.datetime()` vira
  `z.string().datetime()`; o `@hookform/resolvers` v3+ aceita os dois.
- **TypeScript 7**: não é o padrão do template do SDK 58; rode o `tsc` antes de trocar.
