---
name: react-native-blueprint
description: Use ao criar, estruturar, revisar ou migrar um app React Native de produção com Expo e TypeScript - app novo do zero, rotas no Expo Router e camadas (rotas, features, services, stores), cliente de API com TanStack Query e refresh de token, expo-secure-store, OAuth com expo-auth-session, cache offline, push com expo-notifications, app.config.ts com variantes, variáveis de ambiente EAS, relatório de erros, acessibilidade, i18n, Jest e React Native Testing Library, e2e com Maestro, GitHub Actions, EAS Build, EAS Submit e EAS Update com runtime versions, rótulos de privacidade e textos de permissão das lojas, README e runbook; design system mobile com tokens, escala de fonte, modo escuro e atomic design; decisões de arquitetura e ADRs (gerenciado ou prebuild, Expo Router ou React Navigation, estado de servidor ou de cliente, offline-first, monorepo com web, módulos nativos); ou levar um app React Native CLI para o Expo, class components para hooks, prop drilling para stores e queries, e upgrades de SDK do Expo.
license: MIT
metadata:
  escopo: blueprint
  author: Caio Gonçalves
  language: pt-BR
  summary: Construa, desenhe, decida e migre um app Expo + TypeScript a partir de um blueprint testado - Expo Router, TanStack Query com refresh de token, armazenamento seguro, cache offline, push, EAS Build/Submit/Update com runtime version por fingerprint, tokens de design e ADRs.
  tags:
  - react-native
  - expo
  - expo-router
  - typescript
  - eas
  - eas-build
  - eas-update
  - tanstack-query
  - zustand
  - react-hook-form
  - zod
  - secure-store
  - push-notifications
  - offline
  - design-system
  - atomic-design
  - acessibilidade
  - jest
  - testing-library
  - maestro
  - github-actions
  - app-store
  - google-play
  - adr
  - migracao
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Blueprint de produção React Native (Expo)

Uma skill, quatro modos. Escolha o modo pelo pedido e siga só a seção dele:

| A pessoa quer… | Modo |
| -------------- | ---- |
| começar um app novo, ou deixar um app pronto para produção e para as lojas | [1. Construir](#modo-1-construir) |
| criar ou corrigir tokens, componentes, modo escuro, acessibilidade | [2. Design system](#modo-2-design-system) |
| escolher entre opções, ou registrar uma escolha | [3. Decidir](#modo-3-decidir) |
| sair do RN CLI, modernizar código antigo, subir o SDK | [4. Migrar](#modo-4-migrar) |

O starter foi executado em 2026-12-02 com **Expo SDK 58.1, React Native 0.88.1, React 19.3,
Expo Router 58, TanStack Query 5.108, Zod 4.6, Jest 30 com jest-expo e React Native Testing
Library 14, TypeScript 6.0** (a versão que o template do SDK fixa). O que foi rodado, o que só
foi lido e o que não foi checado: [verified-facts.md](references/verified-facts.md).

## Antes de qualquer modo: leia o projeto

1. `package.json`: a versão do `expo` (sem ele, é RN CLI), o roteador (`expo-router` ou
   `@react-navigation/*`), bibliotecas de estado e dados, o runner de testes. `npx expo-doctor`
   se for Expo.
2. `ios/` e `android/` estão no git? Versionados e editados à mão é app bare; ignorados ou
   ausentes é Continuous Native Generation (gerenciado).
3. `app.json` / `app.config.ts` e `eas.json`: variantes, canais, `runtimeVersion`.
4. Em app que já existe, as convenções dele valem para o código que você tocar; este blueprint
   é o alvo para onde você caminha, uma mudança por vez (Modo 4).

Pronto quando você souber dizer: versão do SDK e do RN, gerenciado ou bare, roteador, onde os
dados do servidor são buscados, onde ficam os tokens, como builds e updates saem hoje.

## A stack e o porquê

| Assunto | Escolha | Por quê | Escolha a alternativa quando |
| ------- | ------- | ------- | ---------------------------- |
| Framework | Expo gerenciado (CNG): `ios/` e `android/` gerados, fora do git | upgrade de SDK vira troca de versão mais config plugins; o EAS compila sem Mac | um SDK nativo não tem config plugin e exige editar arquivo nativo à mão ([decisões](references/decisions.md#gerenciado-cng-ou-pastas-nativas-versionadas)) |
| Navegação | Expo Router, `src/app/` | a documentação do Expo recomenda para projetos Expo; rotas tipadas, deep links e URLs web de graça; `Stack.Protected` para auth | uma árvore grande de React Navigation que já existe: mantenha, é sobre ela que o router roda |
| Estado do servidor | TanStack Query + `api.request(path, zodSchema)` | cache, retentativas, rebusca ao voltar para o app, cache persistido para leitura offline | - |
| Estado do cliente | Zustand, stores pequenas (status da sessão, preferências) | sem provider, legível fora do React (o cliente de API encerra a sessão) | - |
| Estilo | `StyleSheet` + tokens tipados + `useColorScheme` | nenhum plugin de build, o tipo pega token errado, nada de acoplamento Tailwind/Babel em upgrade de SDK | time fluente em Tailwind que compartilha classes com um app web: NativeWind ([decisões](references/decisions.md#stylesheet--tokens-ou-nativewind)) |
| Formulários | React Hook Form + `zodResolver` | inputs não controlados, um schema valida e normaliza | - |
| Auth | access token curto em memória, refresh token rotativo no `expo-secure-store` | Keychain/Keystore, nunca AsyncStorage; refresh em voo único no 401 | provedor OAuth/OIDC: `expo-auth-session` com PKCE ([auth-e-dados](references/auth-and-data.md#oauth-com-expo-auth-session)) |
| Testes | Jest (`jest-expo`) + React Native Testing Library; e2e com Maestro | a documentação do Expo traz os dois; fluxos Maestro são YAML e rodam no EAS Workflows | Detox quando precisar de sincronização gray-box com um runner JS ([testes](references/testing.md#maestro-ou-detox)) |
| Entrega | EAS Build, Submit, Update; `runtimeVersion: { policy: "fingerprint" }` | um update só chega a binários cuja camada nativa é compatível | - |

## Arquitetura (todos os modos)

```
src/app/                 só rotas: _layout.tsx (providers, guarda de auth, ErrorBoundary), telas
src/features/<x>/        api.ts (hooks de query e mutation), schema.ts (Zod), organismos (forms, listas)
src/components/atoms|molecules|templates/   UI sem domínio, só tokens
src/services/            api-client (refresh, modelo de erro), api (instância ligada), token-storage,
                         query-client (persistência, rebusca), notifications, error-reporting
src/stores/              Zustand, só estado do cliente
src/theme/               tokens.ts, useTheme.ts
app.config.ts · eas.json · .maestro/ · __tests__/
```

Regra de dependência: `app → features → components | services | stores | theme`; services podem
escrever em stores; ninguém importa `app/`, e uma feature não importa outra. Regras completas e
a opção de i18n: [architecture.md](references/architecture.md).

## Modo 1: Construir

Comece de [templates/starter/](templates/starter/), verificado com lint, typecheck, 19 testes
Jest, `expo-doctor` (20/20), exports Android e web e um prebuild Android. Copie, troque `acme`
(slug, scheme, bundle ids) e substitua `projects` pelo domínio real. Todo passo termina numa
checagem que você roda.

1. **Base.** Copie o starter, `npm install`, `cp .env.example .env`. Pronto: `npm run check` e
   `npx expo-doctor` saem com 0.
2. **Config e variantes.** `app.config.ts` deriva nome, scheme e bundle id de `APP_VARIANT`;
   `eas.json` liga perfis a ambientes e canais do EAS; `eas init` dá o `EAS_PROJECT_ID`.
   Pronto: `APP_VARIANT=production npx expo config --type public` mostra o id de produção,
   `runtimeVersion.policy: fingerprint` e a URL de updates.
3. **Env.** Valores públicos como `EXPO_PUBLIC_*`, validados em `src/env.ts`; valores da nuvem
   com `eas env:set`. Segredo nunca entra no app. Pronto: um `EXPO_PUBLIC_API_URL` inválido
   derruba a abertura com uma mensagem do Zod que cita a variável.
4. **Navegação.** Rotas em `src/app/`, grupos para as áreas logadas, `Stack.Protected` como
   guarda. Pronto: um usuário deslogado não chega a `(app)` por deep link (teste com
   `npx uri-scheme open acme-development://` num simulador).
5. **Cliente de API e auth.** Mantenha `services/api-client.ts` (modelo de erro, resposta
   validada com Zod, refresh em voo único, rotação) e `token-storage.ts`. Contrato do servidor
   e OAuth: [auth-and-data.md](references/auth-and-data.md). Pronto: os testes do api-client
   passam, inclusive três 401 em paralelo → um refresh, e refresh recusado → fim da sessão.
6. **Primeira feature.** `features/<x>/api.ts` com query keys, `schema.ts`, um organismo que
   renderiza carregando, erro com nova tentativa, vazio e lista. Pronto: cada estado aparece num
   teste ou no simulador; os callbacks da FlatList são estáveis (definidos fora do render).
7. **Formulários.** RHF + `zodResolver`, molécula `FormField`, erro do servidor vira texto.
   Pronto: um teste prova que entrada inválida não é enviada e que os valores saem normalizados.
8. **Offline e cache.** Cache de queries persistido (`gcTime` ≥ `maxAge`), rebusca ao voltar
   para o app, `retry` ignora 4xx. Escrita offline: [auth-and-data](references/auth-and-data.md#offline).
   Pronto: em modo avião a última lista ainda aparece depois de abrir o app do zero.
9. **Push.** `services/notifications.ts`; peça permissão depois de uma ação que precise dela,
   mande o token à API, trate o toque com uma rota. Pronto: um push da ferramenta do Expo chega
   a um aparelho físico e o toque abre a tela certa.
10. **Erros e observabilidade.** `ErrorBoundary` da rota + `reportError`; ligue Sentry ou similar
    seguindo [release-and-operations.md](references/release-and-operations.md#relatório-de-erros).
    Pronto: um erro forçado no render mostra o fallback e chega ao provedor com release e id do
    update, sem tokens nem valores de formulário.
11. **Acessibilidade e i18n.** Checklist do Modo 2 em toda tela; textos via i18n se houver mais
    de um idioma previsto. Pronto: VoiceOver/TalkBack leem cada controle com seu papel, e a maior
    fonte do sistema não quebra nenhuma tela.
12. **Testes.** Testes de unidade e de componente em `__tests__/*-test.ts(x)`, um fluxo Maestro
    por jornada crítica. [testing.md](references/testing.md). Pronto: `npm test` passa;
    `maestro test .maestro/` passa num build de preview.
13. **CI.** `.github/workflows/ci.yml`: checagens, doctor, export; na main, build de preview no
    EAS e update. Pronto: o workflow passa num pull request; `EXPO_TOKEN` é segredo do repositório.
14. **Publicação nas lojas.** EAS Build de produção, EAS Submit, ficha da loja, rótulos de
    privacidade e textos de permissão pelo checklist em [release-and-operations.md](references/release-and-operations.md#checklist-das-lojas).
    Pronto: um build está no TestFlight e na trilha interna do Play, e o checklist está marcado.
15. **Updates OTA.** `eas update` por canal, rollout, rollback. Pronto: uma mudança só de JS chega
    ao build de preview, e uma mudança com módulo nativo novo não chega (fingerprint diferente).
16. **Entrega.** README (rodar, scripts, estrutura, ambientes) e runbook (release, update,
    rollback, mudança nativa, incidente). Pronto: alguém novo roda o app só com o README.

Relate no fim: os comandos rodados com seus códigos de saída, e os passos que exigem aparelho
ou conta EAS que você não conseguiu rodar. Passo sem checagem rodada é relatado como não feito.

## Modo 2: Design system

Leia [design-system.md](references/design-system.md) e siga a ordem dele: tokens em
`src/theme/tokens.ts` (papéis de cor com orçamento 60-30-10 para claro e escuro, escala
tipográfica com teto de escala de fonte, espaçamento de 4 pontos, raios, elevação que funciona
nas duas plataformas, `minTouch`), `useTheme()` sobre `useColorScheme`, depois atoms →
molecules → organisms → templates → telas, cada nível com seu contrato de acessibilidade. Os
`theme/`, `atoms/`, `molecules/FormField` e `templates/Screen` do starter são a referência;
`__tests__/design-system-test.tsx` checa o contraste.

Pronto quando: nenhum componente tem cor, tamanho de fonte ou espaçamento cru; todo elemento
tocável tem `accessibilityRole`, rótulo e alvo de 48 pontos (ou `hitSlop`); os testes de
contraste passam nos dois esquemas; o checklist no fim do design-system.md está marcado;
existem capturas de tela no claro, no escuro e na maior fonte.

## Modo 3: Decidir

Para perguntas como "gerenciado ou bare?", "Expo Router ou React Navigation?", "precisamos de
offline-first?" ou "compartilhar código com o app web?":

1. Leia a seção correspondente de [decisions.md](references/decisions.md).
2. Anote as forças com números (usuários offline, SDKs nativos exigidos, ritmo de release,
   time, compartilhamento com a web).
3. Compare pelo menos duas opções mais "não fazer nada", em custo de construir, operar e desfazer.
4. Recomende uma e diga qual sinal faria você reabrir a decisão.
5. Registre com [templates/adr-template.md](templates/adr-template.md) em
   `docs/adr/NNNN-<slug>.md`.

Pronto quando o ADR nomeia a decisão, as opções recusadas com motivo, as consequências
(inclusive impacto em revisão de loja e updates) e um gatilho de revisão. Decisões que mudam
custo, tratamento de dados ou permissões são propostas à pessoa, nunca aplicadas em silêncio.

## Modo 4: Migrar

Leia [migration.md](references/migration.md). O formato de toda migração:

1. Linha de base: versões, build verde nas duas plataformas e testes de caracterização (Jest
   para lógica, um fluxo Maestro por jornada crítica) que fixam o comportamento de hoje. Copie
   [templates/migration-tracker.md](templates/migration-tracker.md).
2. Uma tela, um módulo ou um passo de SDK por mudança. Caminho antigo e novo convivem.
3. Depois de cada passo: testes passam, um build de preview instala e abre, a linha do
   acompanhamento é marcada. Só então o código antigo é apagado.
4. Upgrade de SDK é uma versão major por vez com `npx expo install expo@^<próxima> --fix`, o
   changelog lido antes, e um build novo (o fingerprint muda).

Pronto quando o acompanhamento não tem linha aberta, o caminho antigo (scripts do RN CLI, class
components, props repassadas) sumiu e os testes de caracterização continuam passando.

## Armadilhas encontradas ao testar este blueprint

| Sintoma | Causa | Correção |
| ------- | ----- | -------- |
| `z.email().trim()` rejeita `"  ana@x.com "` | no Zod 4 a checagem de formato roda antes do trim | `z.string().trim().toLowerCase().pipe(z.email())` |
| ESLint `import/namespace`: `AndroidImportance` não encontrado em `Notifications` | o eslint-plugin-import não segue enums por `export *` | importe o enum pelo nome de `expo-notifications` |
| o prebuild avisa "userInterfaceStyle: Install expo-system-ui" | o modo escuro no Android precisa desse módulo | `npx expo install expo-system-ui` (já no starter) |
| exemplos antigos chamam `render(...)` sem `await` | o SDK 58 pede RNTL 14, cujo `render` a documentação do Expo usa com `await` | `await render(...)` e `await fireEvent.*(...)`; o `await` não atrapalha se a chamada for síncrona |
| `npx expo install x "--" --dev` (a forma documentada para Windows) ainda pôs x em `dependencies` no Windows PowerShell 5.1 | o shell engole o separador `--` | mova as entradas para `devDependencies` à mão, ou rode o comando no cmd ou no bash |
| `npm install` pula as devDependencies | `NODE_ENV=production` no shell | remova a variável antes de instalar |
