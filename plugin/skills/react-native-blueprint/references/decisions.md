# Decisões

Cada seção traz o padrão, as forças que o invertem e quanto custa desfazer. Registre o
resultado com `templates/adr-template.md`.

## Gerenciado (CNG) ou pastas nativas versionadas

Padrão: **CNG**. `ios/` e `android/` são gerados por `npx expo prebuild` (local ou no EAS) a
partir do app config e dos config plugins, e ficam fora do git.

- Inverta para pastas nativas versionadas quando: um SDK de fornecedor exige edição nativa que
  nenhum config plugin expressa e escrever um plugin local (algumas dezenas de linhas em
  `plugins/`) não é viável; ou um app brownfield embute React Native num app nativo existente.
- Meio-termo primeiro: um config plugin local, ou um módulo Expo (`npx create-expo-module --local`).
- Custo de versionar: todo upgrade de SDK vira um diff nativo para mesclar à mão.
- Desfazer: apagar as pastas e levar as edições para plugins; difícil depois de meses de divergência.

## Expo Router ou React Navigation

Padrão: **Expo Router**. A documentação do Expo recomenda para projetos Expo e o
`create-expo-app` já vem com ele; rotas por arquivo dão deep links, rotas tipadas e URLs web.

- Mantenha React Navigation quando: uma árvore grande de navegadores funciona e migrar não traz
  nada que o produto precise; ou a navegação é muito dinâmica (telas definidas em tempo de execução).
- Em tempo de execução não são rivais: o Expo Router é construído sobre o React Navigation,
  então opções de navegador e a maioria das bibliotecas continuam valendo.
- Desfazer: moderado; telas mudam de arquivo, chamadas passam de `navigation.navigate` para `router.push`.

## StyleSheet + tokens ou NativeWind

Padrão: **StyleSheet + tokens tipados**.

- NativeWind quando: o time escreve Tailwind todo dia, compartilha vocabulário de classes com um
  app web e aceita uma integração Babel/Metro presa a versões específicas de Tailwind e
  NativeWind, o que soma mais um item a checar em todo upgrade de SDK.
- Nos dois casos os tokens são a fonte da verdade; com NativeWind eles vão para o tema do
  Tailwind e os componentes usam classes semânticas (`bg-surface`), nunca classes de paleta.
- Desfazer: componente por componente; misturar os dois durante uma migração funciona.

## Estado do servidor ou do cliente

Padrão: **TanStack Query para tudo que o servidor possui, Zustand para o resto**
([arquitetura](architecture.md#estado-do-servidor-e-estado-do-cliente)). Redux Toolkit + RTK
Query é razoável num app que já usa; não adicione num app novo.

## Offline-first

Padrão: **online-first com cache de leitura persistido** (starter). Inverta para offline-first
quando as pessoas precisam criar e editar dados sem conexão por horas (trabalho de campo,
viagem) e conflitos são aceitáveis de resolver.

| Opção | Serve para | Custo |
| ----- | ---------- | ----- |
| Cache de queries persistido (starter) | ler offline, escrever online | o menor |
| Mutations enfileiradas com chave de idempotência | quedas curtas, escritas simples | médio: repetição, ordem, interface para pendentes |
| Banco local como fonte da verdade (`expo-sqlite` + motor ou serviço de sync) | muito tempo offline, muitas entidades | alto: migração de schema no aparelho, regras de conflito, API de sync |

Escreva a regra de conflito (última escrita vence, merge por campo, manual) antes de escolher a ferramenta.

## Monorepo com app web

- Compartilhe: schemas Zod e tipos, lógica do cliente de API, funções de domínio puras, tokens (como dados).
- Não compartilhe por padrão: componentes. UI web e nativa divergem em navegação, entrada e
  layout; o `react-native-web` (incluso no Expo) serve para web administrativa, não para site de marketing.
- Ferramentas: workspaces de pnpm ou Bun, `packages/shared`; o Metro suporta workspaces (confira
  o guia de monorepo do Expo para o SDK em uso); uma base de configuração TypeScript.
- Considere a saída web do Expo Router quando o app web for o mesmo produto do app mobile.

## Módulos nativos

Ordem de preferência: um módulo do Expo SDK → uma biblioteca da comunidade mantida, listada na
documentação do Expo ou no React Native Directory, com suporte à New Architecture → um módulo
Expo local em Swift/Kotlin (`create-expo-module --local`) → um fork. Toda dependência nativa
muda o fingerprint, então sai com build novo, nunca como update.
