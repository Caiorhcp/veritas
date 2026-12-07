# Acompanhamento de migração: <projeto>

Objetivo: <ex.: CRA para Vite; fetch nos componentes para TanStack Query; API sem tipos para schemas compartilhados>
Início: AAAA-MM-DD · Responsável: <nome> · Regra: a main continua publicável depois de cada linha.

## Linha de base (preencha antes da primeira mudança)

- [ ] Versões: React ____ · bundler ____ · router ____ · TypeScript ____ · framework da API ____
- [ ] Build passa na main (tempo: ____ ; JS inicial: ____ kB gzip)
- [ ] Testes de caracterização cobrem toda tela e endpoint marcados como críticos abaixo
- [ ] Taxa de erro e p95 de latência anotados (fonte: ____)

## Ferramenta de build (CRA → Vite)

- [ ] `index.html` na raiz, `%PUBLIC_URL%` removido
- [ ] `REACT_APP_*` → `VITE_*` (faltam: ____), `src/env.ts` valida
- [ ] proxy movido para `server.proxy`
- [ ] componentes SVG e extensões de arquivos com JSX corrigidos
- [ ] Jest → Vitest (suítes restantes: ____)
- [ ] `react-scripts` removido

## Telas

| Tela | Componente | Crítica | Teste de caract. | Fetch → hook de query | Form → RHF + Zod | Dividida em atoms/organisms | Publicada | Código antigo apagado |
| ---- | ---------- | ------- | ---------------- | --------------------- | ---------------- | --------------------------- | --------- | --------------------- |
| /projects | ProjectsPage.jsx | sim | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Endpoints

| Endpoint | Quem chama | Schema no shared | SPA valida | API valida | Formato de erro | No OpenAPI | Teste de posse |
| -------- | ---------- | ---------------- | ---------- | ---------- | --------------- | ---------- | -------------- |
| GET /projects | ProjectsPage | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Registro

| Data | Mudança | PR | Resultado / incidente |
| ---- | ------- | -- | --------------------- |
