# Acme Mobile

Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router · TanStack Query · Zustand.

## Rodar

```sh
npm install
cp .env.example .env          # defina EXPO_PUBLIC_API_URL
npx expo start                # aperte i / a, ou leia o QR com um development build
```

O Expo Go deixa de abrir este app quando entram módulos nativos que ele não traz; gere um
development client a cada mudança nativa: `eas build --profile development --platform ios`.

## Scripts

| Script | O que faz |
| ------ | --------- |
| `npm run check` | lint + typecheck + testes de unidade (o que a CI roda primeiro) |
| `npm run doctor` | `expo-doctor`: saúde de dependências e config |
| `npx expo export --platform android` | gera o bundle JS, sem toolchain nativa |
| `maestro test .maestro/` | e2e num simulador com build de preview ou development |

## Estrutura

```
src/app/            só rotas (Expo Router): compõem features, sem fetch, sem regra de negócio
src/features/<x>/   hooks de query/mutation (api.ts), schemas, organismos da feature
src/components/     atoms → molecules → templates; sem domínio, só tokens
src/services/       cliente de API, armazenamento de token, query client, notificações, relatório de erros
src/stores/         Zustand, só estado do cliente (status da sessão, preferências)
src/theme/          tokens e useTheme
```

## Ambientes

| Variante | Bundle id | Ambiente EAS | Canal de update |
| -------- | --------- | ------------ | --------------- |
| development | com.acme.mobile.development | development | development |
| preview | com.acme.mobile.preview | preview | preview |
| production | com.acme.mobile | production | production |

Os valores ficam nas variáveis de ambiente do Expo (`eas env:set`; `eas env:pull --environment
development` para trabalhar localmente). `EXPO_PUBLIC_*` vai para o bundle: só valores públicos.

## Runbook

- **Publicar um binário**: `eas build --profile production --platform all`, depois
  `eas submit --profile production --platform all`. Passa pela revisão das lojas.
- **Mandar uma correção só de JS**: `eas update --channel production --environment production --message "<o quê>"`.
  Chega só aos binários com a mesma runtime version (política fingerprint).
  Comece com rollout: `eas update ... --rollout-percentage 10`, acompanhe as sessões sem crash e depois aumente.
- **Desfazer um update**: `eas update:rollback` (ou republique o grupo de update anterior no canal).
- **Mudança nativa** (módulo nativo novo, upgrade de SDK, mudança de config plugin): o
  fingerprint muda, então um update não chega aos binários antigos. Publique um build novo antes.
- **Trocar segredos**: o app não guarda segredo. Troque as chaves do lado da API; revogue os
  refresh tokens no servidor para forçar logout.
- **Primeiro incidente**: veja no provedor de erros a release e o id do update; desfaça o update
  se ele for a causa, senão hotfix + update, e registre o que aconteceu.
