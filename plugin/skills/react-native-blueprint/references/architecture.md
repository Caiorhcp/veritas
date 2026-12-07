# Arquitetura

## Camadas e o que cada uma pode importar

| Camada | Pasta | Guarda | Pode importar |
| ------ | ----- | ------ | ------------- |
| Rotas | `src/app/` | arquivos `_layout.tsx` (providers, guardas, headers), uma tela por arquivo | features, components, services (só tipos), stores (leitura) |
| Features | `src/features/<x>/` | `api.ts` (query keys + hooks), `schema.ts`, organismos como `SignInForm`, `ProjectList` | components, services, stores, theme |
| Components | `src/components/atoms|molecules|templates/` | UI sem domínio | theme, componentes de nível inferior |
| Services | `src/services/` | cliente de API, armazenamento, query client, notificações, relatório de erros | stores, `env` |
| Stores | `src/stores/` | Zustand: status da sessão, preferências, flags de UI que sobrevivem a uma tela | nada de `src/` |
| Theme | `src/theme/` | tokens, `useTheme` | nada de `src/` |

Regras que mantêm isso de pé:

- Rotas só compõem. Tela que ganha um `useEffect` com `fetch`, uma regra de negócio ou um
  `StyleSheet` maior que o espaçamento do layout está fazendo trabalho de feature: mova.
- Uma feature não importa outra. O que é comum desce um nível (um componente, um service) ou
  vira uma feature nova.
- Só `services/api.ts` conhece a URL base; só `token-storage.ts` toca o SecureStore.
- Toda resposta do servidor passa por um schema Zod na fronteira (`api.request(path, schema)`).
  Schema que não bate vira relatório de bug, não crash num componente qualquer.
- O Expo Router trata todo arquivo em `src/app/` como rota. Helpers, hooks e testes não moram lá.

## Estado do servidor e estado do cliente

| Dado | Mora em | Por quê |
| ---- | ------- | ------- |
| Tudo que a API possui (listas, perfil, configurações guardadas no servidor) | TanStack Query | cache, deduplicação, retentativas, invalidação, persistência |
| Status da sessão, preferência de tema, onboarding visto | Zustand (persistido com AsyncStorage quando preciso) | pequeno, síncrono, legível fora do React |
| Rascunho de formulário | React Hook Form | local, descartado no envio |
| Tokens | refresh no SecureStore, access numa closure do cliente de API | nunca em store, nunca no AsyncStorage |

Copiar dado de query para uma store é o cheiro mais comum: cria duas fontes de verdade.
Derive num seletor (`select` no `useQuery`).

## Query keys e invalidação

- Um objeto `xKeys` por feature: `{ all: ["projects"], detail: (id) => ["projects", id] }`.
- Mutations invalidam a key mais estreita que mudou; update otimista só onde a interface
  pareceria quebrada sem ele (toggles, reordenação), sempre com rollback no `onError`.
- No logout e no fim da sessão, `queryClient.clear()`: o cache de um usuário nunca aparece para
  o próximo, e a cópia persistida vai junto.

## Listas e desempenho

- `FlatList` (ou FlashList para listas longas e heterogêneas) com `keyExtractor` e `renderItem`
  definidos fora do componente ou memorizados; cada linha é um componente.
- Imagens com `expo-image` (cache, placeholder) quando o app mostrar imagens remotas.
- Evite objetos inline em linhas quentes; meça com o profiler do React DevTools antes de
  espalhar `memo`.

## Forma da navegação (Expo Router)

```
src/app/_layout.tsx        Stack com guardas Stack.Protected, providers, ErrorBoundary
src/app/sign-in.tsx        só deslogado
src/app/(app)/_layout.tsx  stack logada (ou Tabs) com headers no tema
src/app/(app)/index.tsx    primeira tela logada
src/app/(app)/projects/[id].tsx   rota dinâmica; tipada com experiments.typedRoutes
```

Deep links caem nos mesmos arquivos (`acme://projects/42`). Guarda falsa tira as telas do
navegador, então um deep link para `(app)` cai no login enquanto a pessoa está deslogada.

## Opção de i18n

Adicione quando um segundo idioma estiver no plano, não antes; adaptar depois é mecânico.

- `npx expo install expo-localization`, depois `i18next` + `react-i18next`.
- Textos em `src/i18n/<idioma>.json`, chaves por feature (`auth.signIn.title`); o idioma do
  aparelho, por `getLocales()[0].languageCode`, escolhe a língua, com escolha do usuário numa store.
- Datas e números com `Intl` (o Hermes traz); nunca concatene pedaços traduzidos.
- Ficha da loja, textos de permissão (`locales` no app config) e textos de push também são traduzidos.
- Teste: renderize as telas-chave no idioma mais longo e com a maior fonte.
