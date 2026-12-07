# Auth, cliente de API, offline e push

## O contrato de API que o starter espera

| Endpoint | Corpo | Sucesso | Falha |
| -------- | ----- | ------- | ----- |
| `POST /auth/sign-in` | `{ email, password }` | `200 { accessToken, refreshToken }` | `401 { error: { code, message } }` |
| `POST /auth/refresh` | `{ refreshToken }` | `200 { accessToken, refreshToken }` (refresh token novo a cada vez) | `401` → o app desloga |
| qualquer outra rota | JSON | JSON validado com o schema Zod da rota | `{ error: { code, message } }` |

No servidor, como nos blueprints de API do Veritas: access token válido de 5 a 15 minutos;
refresh tokens guardados em hash, trocados a cada uso, e **reuso de um refresh token antigo
revoga a família inteira** (é assim que se detecta token roubado). O logout também revoga no servidor.

## Por que os tokens ficam separados

- Access token numa closure dentro de `createApiClient`: nunca persistido, some quando o processo morre.
- Refresh token no `expo-secure-store` (Keychain no iOS, Keystore no Android), com
  `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` para não migrar para outro aparelho via backup.
- AsyncStorage é arquivo comum: nunca token, nunca dado pessoal que você não mostraria na tela.
- A web não tem armazenamento seguro; o starter guarda a sessão web só em memória. Um alvo web
  de verdade deve usar sessão em cookie httpOnly em vez de bearer token.

## O fluxo de refresh

1. Uma requisição volta 401 (fora de `/auth/*`).
2. `refresh()` começa uma vez só; os 401 simultâneos esperam a mesma promise (voo único).
3. Sucesso: access token novo em memória, refresh token novo no SecureStore, a requisição
   original é repetida uma vez.
4. Falha: SecureStore limpo, `onSessionEnd` limpa o cache de queries e põe a store de sessão em
   `signedOut`; o `Stack.Protected` troca para o login.

Na abertura, `restoreSession()` roda o mesmo refresh; o layout raiz não renderiza nada até
terminar, então a splash nativa continua visível e nenhuma tela logada pisca.

## OAuth com expo-auth-session

Para "Entrar com Google/Microsoft/seu IdP":

- `npx expo install expo-auth-session expo-crypto expo-web-browser`.
- Authorization Code + PKCE, com o app como cliente público (nunca client secret no app).
  `useAuthRequest` com `makeRedirectUri({ scheme })`; o `scheme` vem do app.config.ts, então
  cada variante tem sua própria redirect URI para registrar no provedor.
- Troque o code **na sua API** (ou direto com PKCE se o IdP aceitar cliente público) e emita o
  seu par access/refresh. O app guarda só os seus tokens, não os do IdP.
- Sign in with Apple é exigido pelas regras da App Store quando há outros logins sociais de
  terceiros no iOS (confira a diretriz atual): `expo-apple-authentication`.
- Teste redirect com development build, não com o Expo Go, para bater com produção.

## Erros que a interface mostra

| `ApiError` | Usuário vê | Reportado |
| ---------- | ---------- | --------- |
| `status 0, NETWORK` | "Sem conexão" + tentar de novo; dados em cache continuam na tela | não |
| 401 depois de refresh recusado | tela de login | não |
| 403, 404, 409, 422 | texto específico a partir do `code` | não |
| 5xx, erro de parse do Zod | erro genérico + tentar de novo | sim (`reportError`) |

## Offline

Leitura (já no starter): o cache de queries persiste no AsyncStorage via
`PersistQueryClientProvider`; `gcTime` precisa ser pelo menos o `maxAge` do persister, e a
chave do persister (`buster`) deve mudar quando o formato em cache mudar numa versão.

Consciência de rede: no React Native, o TanStack Query assume que está online. Para pausar
queries e mutations offline, ligue o `onlineManager` ao `@react-native-community/netinfo`
(ou ao `expo-network`):

```ts
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((s) => setOnline(!!s.isConnected)),
);
```

Escrita offline: comece com "bloquear e explicar" (desabilite o envio e diga por quê). Enfileire
escritas só quando o produto precisar; aí use `scope` nas mutations, mutations pausadas
persistidas com `setMutationDefaults` e chaves de idempotência na API para que repetir nunca
duplique. Offline-first de verdade (banco local como fonte da verdade, motor de sincronização) é
decisão de arquitetura: [decisions.md](decisions.md#offline-first).

## Notificações push

- `services/notifications.ts`: handler em primeiro plano, canal Android, permissão, Expo push
  token (precisa do `projectId`, definido pelo `eas init`). Push exige aparelho físico e build de
  development ou release; Expo Go e simulador não servem de teste.
- Peça depois de uma ação que deixe o valor óbvio ("me avise quando a exportação terminar"),
  nunca na primeira abertura. Um prompt negado no iOS não reaparece; leve a pessoa aos Ajustes.
- Envie `{ token, platform, deviceId }` à API depois do login; apague no logout.
- Toque na notificação: ponha uma rota no payload (`data.url`) e navegue com `router.push` a
  partir de um `addNotificationResponseReceivedListener` no layout raiz; leia também
  `getLastNotificationResponseAsync()` para aberturas a frio.
- Credenciais de push (chave APNs, conta de serviço FCM V1) ficam no `eas credentials`.
- Payload leva ids, não dado pessoal: a tela de bloqueio é pública.
