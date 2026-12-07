# Testes

## A pirâmide de um app mobile

| Nível | Ferramenta | O que prova | Onde |
| ----- | ---------- | ----------- | ---- |
| Unidade | Jest (preset `jest-expo`) | lógica pura: cliente de API, schemas, mapeadores, cálculo de token | `__tests__/*-test.ts` |
| Componente | React Native Testing Library | um organismo renderiza os estados e chama o handler certo | `__tests__/*-test.tsx` |
| Rota | `expo-router/testing-library` (`renderRouter`) | guardas e deep links caem na tela certa | opcional, por guarda crítica |
| E2E | Maestro | um build de verdade no simulador: login, o caminho do dinheiro, toque no push | `.maestro/*.yaml` |
| Manual | matriz de aparelhos | push, biometria, câmera, builds de loja | checklist de release |

O preset jest-expo reconhece arquivos `-test.ts(x)`; ele simula o lado nativo dos módulos Expo,
então código que precisa do comportamento nativo real (SecureStore, notificações) é testado por
uma costura (o starter passa `storage` e `fetchFn` para `createApiClient`).

## Regras

- Consulte pelo que o usuário percebe: `getByRole("button", { name })`, `getByLabelText`,
  `getByText`. Teste que precisa de `testID` indica controle sem nome acessível (no Maestro é
  diferente: ids são seletores estáveis).
- Organismos recebem dados e callbacks por props (`SignInForm({ onSubmit })`); a tela liga a
  mutation. Assim o teste do organismo não precisa simular rede.
- Para hooks com TanStack Query, renderize com um `QueryClient({ defaultOptions: { queries:
  { retry: false } } })` novo por teste.
- Snapshot só para tokens ou helpers de layout puros; a documentação do Expo recomenda e2e para UI.
- `await render(...)` e `await fireEvent.*(...)` com RNTL 14 (exigido pelo SDK 58 nos testes de router).
- Simule módulos na costura, não lá dentro: `jest.mock("@/services/api")` num teste de tela.

## Maestro ou Detox

Padrão: **Maestro**. A documentação do Expo orienta e2e com Maestro no EAS Workflows; os fluxos
são YAML, não exigem código de teste no app, toleram tempo sem sincronização manual e rodam em
simulador iOS e emulador Android.

Escolha Detox quando: o time quer e2e em TypeScript no mesmo runner dos testes de unidade,
precisa de sincronização gray-box com a thread JS, ou já tem uma suíte Detox. Custo:
configuração nativa por plataforma e mais tempo de CI.

## Maestro na prática

- Build: `eas build --profile preview --platform android` (APK com distribuição interna) ou um
  build para simulador iOS (`ios.simulator: true` num perfil).
- Rodar: `maestro test .maestro/` com o app instalado; o fluxo do starter faz login e logout.
- Seletores estáveis: `testID` nos inputs (`id:` no Maestro), texto visível nos botões.
- Dados de teste: um usuário de e2e numa API de staging; reinicie o estado dele por chamada de
  API antes do fluxo, nunca pela interface.
- CI: rode no EAS Workflows ou num runner macOS/Linux com emulador; mantenha a suíte abaixo de
  dez minutos testando jornadas, não todas as telas.

## O que os 19 testes do starter cobrem

- `api-client-test.ts` (5): refresh e rotação, refresh em voo único, refresh recusado encerra a
  sessão, mapeamento do corpo de erro e da falha de rede, schema que não bate é rejeitado.
- `sign-in-form-test.tsx` (3): validação bloqueia o envio, valores normalizados, erro do servidor anunciado.
- `design-system-test.tsx` (11): cinco pares de contraste × dois esquemas ≥ 4,5:1; papel,
  rótulo, estado ocupado e bloqueio de toque do Button.
