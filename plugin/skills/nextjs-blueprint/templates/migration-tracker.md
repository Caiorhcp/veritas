# Tracker de migração: <projeto>

Objetivo: <ex.: Pages Router para App Router, e lógica de pages/api para features/>
Início: AAAA-MM-DD · Responsável: <nome> · Regra: a main continua publicável depois de cada linha.

## Linha de base (preencha antes da primeira mudança)

- [ ] Versão do Next.js: ____ → alvo ____ ; React ____ → ____
- [ ] `npm run build` passa na main (tempo: ____)
- [ ] Testes de caracterização cobrem toda rota abaixo marcada como "crítica"
- [ ] Números de erro e latência registrados (fonte: ____)

## Rotas

| Rota | Arquivo antigo | Crítica | Testes de caract. | Arquivo novo | Dados movidos para service | Publicado | Arquivo antigo apagado |
| ---- | -------------- | ------- | ----------------- | ------------ | -------------------------- | --------- | ---------------------- |
| /    | pages/index.tsx | sim | [ ] | app/page.tsx | [ ] | [ ] | [ ] |
|      |                |         | [ ]               |              | [ ]                        | [ ]       | [ ]                    |

## Endpoints de API

| Endpoint | Arquivo antigo | Quem chama | Vira | Testes de caract. | Publicado | Arquivo antigo apagado |
| -------- | -------------- | ---------- | ---- | ----------------- | --------- | ---------------------- |
| POST /api/… | pages/api/… | formulário web | Server Action / Route Handler | [ ] | [ ] | [ ] |

## Transversal

- [ ] `_app.tsx` / `_document.tsx` → `app/layout.tsx` (fontes, providers, CSS global)
- [ ] Usos de `getServerSideProps` / `getStaticProps`: ____ restantes
- [ ] Imports de `next/router`: ____ restantes (→ `next/navigation`)
- [ ] `middleware.ts` → `proxy.ts`
- [ ] Variáveis de ambiente validadas em `src/env.ts`
- [ ] Pastas antigas apagadas: `pages/`, `lib/legacy/`

## Registro

| Data | Mudança | PR | Resultado / incidente |
| ---- | ------- | -- | --------------------- |
