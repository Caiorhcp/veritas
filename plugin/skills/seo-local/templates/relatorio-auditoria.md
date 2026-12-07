# Auditoria de SEO local — <site> — <AAAA-MM-DD>

## Resumo
<3 a 5 linhas: maiores riscos, o que foi corrigido, o que a pessoa precisa fazer agora. Sem promessa de posição.>

## Fatos usados
| Unidade | Nome | Endereço | Telefone | Horário | Coordenadas | Fonte de cada fato |
|---|---|---|---|---|---|---|

## Fatos faltando
- <fato> — necessário para <qual correção> — perguntar a <quem>

## Stack
Framework: <Next.js 15 App Router / Vite 6 + React 19 / Django 5 com templates>  Renderização: <SSG / SSR / CSR / templates no servidor>
Fonte dos dados das unidades: <arquivo ou model, ou "nenhuma — unidades digitadas em N arquivos">

## Achados (priorizados)
| # | Gravidade | Área | Prova | Correção | Status |
|---|---|---|---|---|---|
| 1 | Crítico | Indexação | `app/layout.tsx:12` define `robots: { index: false }` para o site todo | Remover; usar só por página onde fizer sentido | Corrigido |

Áreas: Dados das unidades, Páginas, Metadados, Dados estruturados, Rastreamento, Renderização SPA, Desempenho, Links internos, Avaliações, Medição.

## Verificações ao vivo
| URL | Status | URL final | Título | H1 | Canonical | JSON-LD válido | NAP no HTML da primeira resposta |
|---|---|---|---|---|---|---|---|

Core Web Vitals (celular, dados de campo, fonte e data): LCP <x> s · INP <x> ms · CLS <x>

## Mapa de palavras-chave
<tabela de references/palavras-chave.md>

## Mudanças feitas
| Data | Arquivos | O que mudou | Itens do checklist que passaram |
|---|---|---|---|

## Para a pessoa
- Checklist do Perfil da Empresa (uma seção por unidade)
- Programa de avaliações
- Passos do Search Console

## Plano de 30 dias
<de templates/plano-30-dias.md>

## Não verificado
- <item> — <por quê: sem acesso à URL, sem dados do Search Console, exige login, build não rodado etc.>
