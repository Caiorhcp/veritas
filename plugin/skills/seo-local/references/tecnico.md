# SEO local técnico

## Sitemap e robots

- O sitemap lista toda URL canônica e indexável: home, índice de unidades, cada unidade, cada serviço. Gere a partir da mesma fonte de dados das páginas, para unidade nova entrar sozinha.
- URLs absolutas no host canônico. Fora: redirecionamentos, páginas `noindex`, filtros, host de homologação.
- O `robots.txt` libera unidades e serviços e termina com `Sitemap: https://<host>/sitemap.xml`.
- `robots.txt` controla rastreamento, não indexação. Para tirar uma página do índice, use `noindex` e deixe ela ser rastreada ([Google: introdução ao robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro?hl=pt-br)).

## Canonical

- Toda página de unidade tem canonical absoluto apontando para ela mesma.
- Variações da mesma página (parâmetros de campanha, barra no fim, `www`) apontam para uma URL só, e o servidor redireciona as óbvias (HTTP → HTTPS, `www` ↔ sem `www`) com 301.
- Nunca aponte o canonical de todas as unidades para a home: isso pede ao Google que descarte as páginas.

## hreflang (só quando fizer sentido)

Só existe motivo para hreflang se a mesma página tem versão em mais de um idioma ou para mais de uma região (por exemplo `pt-BR` e `es-AR` da mesma unidade). Site em um idioma e um país não precisa.

- Cada variante lista todas as variantes, inclusive ela mesma, e cada destino linka de volta.
- `x-default` é opcional, para a página de escolha de idioma ou a versão padrão.
- Código de idioma ISO 639-1 e região opcional ISO 3166-1 alfa-2 (`pt-BR`). Veja [Google: versões localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions?hl=pt-br).

## Core Web Vitals no celular: o que corrigir primeiro

Limites de "bom" no percentil 75: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 ([web.dev/articles/vitals](https://web.dev/articles/vitals?hl=pt-br)). Dê preferência aos dados de campo (a parte "Descubra o que seus usuários reais estão vivenciando" do PageSpeed Insights, ou o relatório Core Web Vitals do Search Console); dado de laboratório serve para depurar.

Os culpados de sempre em site local, na ordem para verificar:

1. **Imagem principal é o LCP e chega tarde**: Next.js com `next/image` e `priority` (ou `preload` em versões novas; confira a documentação da versão instalada) e `sizes` certo; React puro ou Django: `<img fetchpriority="high">`, `width` e `height` explícitos, `srcset` responsivo, AVIF/WebP, nunca `loading="lazy"` nela.
2. **Iframe do Maps no topo**: troque por imagem estática ou um botão "Como chegar" que abre o Maps; carregue o iframe sob clique ou abaixo da dobra com `loading="lazy"`.
3. **Widgets de terceiros** (chat, agendamento, carrossel de avaliações, gerenciador de tags, botão flutuante de WhatsApp pesado): adie ou carregue após interação; cada um custa INP e thread principal.
4. **Fontes web causando deslocamento**: `font-display: swap` com fonte reserva de métrica parecida, ou `next/font`.
5. **Banner de cookies e barras fixas** empurrando conteúdo: reserve espaço ou sobreponha sem mexer no layout.

## Search Console (a pessoa configura; você escreve os passos)

1. Crie uma **propriedade de domínio** (cobre todos os hosts e protocolos; verificada por registro TXT no DNS) ou, sem acesso ao DNS, uma **propriedade de prefixo de URL** do host canônico (verificável por meta tag, que você coloca no código).
   - Next.js App Router: `export const metadata = { verification: { google: '<token>' } }` no layout raiz.
   - Vite: `<meta name="google-site-verification" content="<token>">` no `index.html`.
   - Django: a mesma meta tag no `base.html`.
2. Envie a URL do sitemap em **Sitemaps**.
3. Rode a **Inspeção de URL** em cada página de unidade e peça indexação das novas ou alteradas.
4. Você não entra no Search Console: peça as exportações ou que a pessoa cole os dados.

## O que acompanhar

| Relatório | O que olhar | Frequência |
|---|---|---|
| Desempenho → Resultados da pesquisa | Impressões, cliques e posição média de cada busca principal do mapa; filtre por página | Semanal |
| Indexação de páginas | Unidades como "Indexada"; investigue "Rastreada, mas não indexada" e "Cópia, o Google escolheu uma página canônica diferente" | Semanal no primeiro mês, depois mensal |
| Core Web Vitals (celular) | Grupos de URL reprovados em LCP, INP ou CLS | Mensal |
| Melhorias / resultados aprimorados | Erros nos tipos de dados estruturados detectados | A cada deploy que mexer em JSON-LD |
| Desempenho do Perfil (pessoa) | Buscas, ligações, pedidos de rota e cliques no site por unidade | Mensal |

## Como medir depois de uma mudança

1. Anote a data e as URLs alteradas (em "Mudanças feitas" no relatório).
2. Compare janelas iguais antes e depois (28 dias contra 28 dias é comum), alinhadas por dia da semana, começando a janela "depois" alguns dias após o deploy para o Google rastrear de novo. Confirme pela Inspeção de URL que a versão nova foi rastreada.
3. Compare por busca e por página, não pelo total do site: uma unidade nova soma impressões que escondem queda em outra.
4. Registre o que pode confundir: sazonalidade, feriados, campanha paga, mudança no Perfil, concorrente novo, atualizações listadas no [Painel de status da Pesquisa Google](https://status.search.google.com/).
5. Relate a diferença com a ressalva. "A posição para 'laboratório Cambuí' foi de 14 para 6 nos 28 dias depois da mudança; o horário no Perfil também foi atualizado nesse período" é um resultado honesto.
