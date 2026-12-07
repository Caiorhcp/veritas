# Migração

Toda migração mantém a `main` publicável. Passos pequenos, cada um verificado num build, cada
um reversível até o caminho antigo ser apagado.

## Linha de base (antes da primeira mudança)

1. Anote as versões: React Native, Expo SDK (se houver), React, navegação, estado, runner de testes, Node.
2. Builds verdes nas duas plataformas a partir de um clone limpo; anote quanto tempo levam.
3. Testes de caracterização: Jest para a lógica que você vai mover, um fluxo Maestro por jornada
   crítica (login, o fluxo principal de criação, pagamento se houver). Eles fixam o
   comportamento de hoje, bugs incluídos.
4. Sessões sem crash e principais erros no provedor atual, para comparar depois.
5. Copie `templates/migration-tracker.md` e preencha a linha de base.

## React Native CLI → Expo (prebuild)

1. `npx install-expo-modules@latest` adiciona o pacote `expo` aos projetos nativos existentes.
   O app continua compilando como antes. Publique.
2. Leve as dependências para versões compatíveis com o SDK com `npx expo install --check`
   (depois `--fix`).
3. Troque módulos da comunidade por módulos Expo só onde compensa (câmera, arquivos, armazenamento seguro).
4. Expresse toda edição manual em `ios/` e `android/` como app config ou config plugin. Mantenha
   uma lista: textos de permissão, schemes, ajustes de Gradle e Podfile, entitlements, arquivos do Firebase.
5. Gere num branch de rascunho com `npx expo prebuild --clean` e compare com as pastas nativas
   antigas até só sobrarem diferenças esperadas.
6. Passe o build para o EAS (ou mantenha build local) nos projetos gerados; depois coloque
   `ios/` e `android/` no `.gitignore`. Essa é a virada para CNG: um PR, fácil de reverter.
7. Opcional depois: Expo Router (abaixo), EAS Update (precisa de `expo-updates` e de um build novo).

## Class components → function components com hooks

Um componente por PR, começando pelas folhas.

- `state` → `useState`/`useReducer`; `componentDidMount` + `componentWillUnmount` → um
  `useEffect` com limpeza; `componentDidUpdate` → efeitos com dependências explícitas.
- Carregamento de dados em métodos de ciclo de vida não vira `useEffect` + `fetch`: vira um hook
  de query da feature (próxima seção).
- Error boundaries continuam classes (ou use o export `ErrorBoundary` do router).
- Confirme com o teste de caracterização do componente antes de apagar a classe.

## Prop drilling e busca improvisada → stores e queries

1. Descubra o que está sendo repassado: dado do servidor ou estado do cliente. A maioria das
   props repassadas é dado do servidor.
2. Dado do servidor → um hook de query em `features/<x>/api.ts` com key; quem consome chama o
   hook direto. Tire a prop das camadas do meio, um nível por vez.
3. Estado do cliente compartilhado por telas distantes → uma store Zustand pequena com seletores.
4. Context fica para injeção de dependência (tema, uma instância de cliente), não para dado que muda.
5. Apague cada prop quando nenhum componente a passar mais.

## React Navigation → Expo Router

1. Instale o Expo Router e aponte `main` para `expo-router/entry`; se a árvore for grande,
   comece com o layout raiz renderizando o navegador existente dentro de uma rota.
2. Leve um navegador por vez para arquivos em `src/app/`; os componentes de tela mudam de lugar sem mudar.
3. Troque `navigation.navigate("Nome", params)` por `router.push("/caminho")` tipado e a config
   de linking pela estrutura de arquivos. Teste de novo cada deep link da config antiga.
4. Fluxos de auth viram guardas `Stack.Protected`.

## Upgrades do Expo SDK

Uma major por vez (57 → 58, nunca 55 → 58 de uma vez).

1. Leia o changelog do SDK e as notas de upgrade de cada biblioteca com código nativo que você usa.
2. `npx expo install expo@^58.0.0 --fix`, depois `npx expo-doctor` até ficar limpo.
3. Suba a stack de testes que o SDK pede (SDK 58: Jest 30 e RNTL 14 para testes de router).
4. Regere os projetos nativos (`npx expo prebuild --clean` se roda localmente); revise as
   mudanças dos config plugins.
5. Development build novo, rode a suíte Maestro, depois um build de preview para testadores.
6. O fingerprint mudou: os usuários só recebem o JS novo com o build novo da loja. Mantenha o
   canal da runtime anterior vivo para hotfix até a adoção estar alta.

## Pronto

O acompanhamento não tem linha aberta; o caminho antigo (scripts do RN CLI, pastas nativas
versionadas se migrou, class components, props repassadas) foi apagado; testes de
caracterização e fluxos Maestro passam; sessões sem crash não estão piores que na linha de base.
