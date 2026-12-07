# Acompanhamento de migração: <app>

Objetivo: <ex.: RN CLI para Expo CNG; classes para hooks; props repassadas para queries; SDK 57 para 58>
Início: AAAA-MM-DD · Responsável: <nome> · Regra: a main gera um build instalável depois de cada linha.

## Linha de base (preencha antes da primeira mudança)

- [ ] Versões: RN ____ · Expo SDK ____ · React ____ · navegação ____ · estado ____ · Node ____
- [ ] Builds a partir de clone limpo passam: iOS (tempo ____) · Android (tempo ____)
- [ ] Testes de caracterização: Jest para a lógica movida; fluxos Maestro para: ____
- [ ] Sessões sem crash ____ % e os 3 principais erros anotados (fonte: ____)

## Camada nativa (RN CLI → Expo CNG)

- [ ] `install-expo-modules` adicionado; o app compila e é publicado sem mudança
- [ ] `npx expo install --check` limpo
- [ ] Toda edição manual em `ios/` / `android/` listada e expressa em app config ou plugin (faltam: ____)
- [ ] Diff do `expo prebuild --clean` revisado: só diferenças esperadas
- [ ] Builds dos projetos gerados (EAS ou local) passam; pastas no `.gitignore`
- [ ] `expo-updates` + política de runtime version definidos; primeiro update chegou a um build de preview

## Upgrades de SDK (uma major por linha)

| De → Para | Changelog lido | `expo install --fix` | doctor limpo | testes | dev build | Maestro | build de preview | build de loja |
| --------- | -------------- | -------------------- | ------------ | ------ | --------- | ------- | ---------------- | ------------- |
| 57 → 58 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Telas

| Tela | Componente | Crítica | Teste de caract. | Classe → hooks | Fetch → hook de query | Props repassadas removidas | Form → RHF + Zod | Só tokens | Arquivo de rota | Código antigo apagado |
| ---- | ---------- | ------- | ---------------- | -------------- | --------------------- | -------------------------- | ---------------- | --------- | --------------- | --------------------- |
| Projetos | ProjectsScreen.js | sim | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Registro

| Data | Mudança | PR | Id do build / update | Resultado / incidente |
| ---- | ------- | -- | -------------------- | --------------------- |
