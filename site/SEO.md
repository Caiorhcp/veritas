# SEO e métricas do site

O que já está no código e o que você precisa clicar fora dele.

## 1. Vercel Web Analytics e Speed Insights

O site já carrega `<Analytics />` e `<SpeedInsights />` (pacotes `@vercel/analytics` e `@vercel/speed-insights`). Os dois são sem cookie e só guardam dado agregado, por isso não precisa de banner. Falta ligar no painel:

1. vercel.com → projeto do site → aba **Analytics** → **Enable** (Web Analytics).
2. Mesmo projeto → aba **Speed Insights** → **Enable**.
3. Faça um redeploy (ou espere o próximo push na `main`). Os dados começam a aparecer depois das primeiras visitas.

Eventos personalizados (clique em "Comprar na Agensi", cópia de comando, download do .vsix) só existem nos planos Pro e Enterprise da Vercel. No Hobby eles não foram adicionados. Se mudar de plano, é um `track("nome")` do `@vercel/analytics` no `onClick` de cada botão.

## 2. Google Search Console

O site está num subdomínio da vercel.app, então a propriedade de **Domínio** (verificação por DNS) não serve: use **Prefixo do URL**.

1. search.google.com/search-console → **Adicionar propriedade** → **Prefixo do URL** → `https://veritasdev.vercel.app/`.
2. Método **Tag HTML**. O Google mostra `<meta name="google-site-verification" content="XXXX" />`. Copie só o `XXXX`.
3. Vercel → projeto → **Settings → Environment Variables** → `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION = XXXX` (ambiente Production) → redeploy.
4. Volte ao Search Console e clique **Verificar**.
5. **Sitemaps** → envie `sitemap.xml`.
6. Opcional: **Inspeção de URL** em `/pt`, `/en`, `/es` e `/pt/pro` → **Solicitar indexação**.

## 3. Bing Webmaster Tools

bing.com/webmasters → **Importar do Google Search Console** (o jeito mais rápido; traz o site e o sitemap). Se preferir a tag, o valor do `msvalidate.01` vai em `NEXT_PUBLIC_BING_SITE_VERIFICATION`.

## 4. O que olhar toda semana

- **Search Console → Desempenho**: impressões, cliques, CTR e posição média; filtre por consulta e por país (BR, ES/MX, EUA). Consulta com muita impressão e CTR baixo pede título e descrição melhores.
- **Search Console → Páginas**: páginas não indexadas e o motivo.
- **Search Console → Core Web Vitals** e **Vercel Speed Insights**: LCP < 2,5 s, INP < 200 ms, CLS < 0,1, separado por celular e computador.
- **Vercel Analytics**: visitantes, páginas mais vistas, de onde vem o tráfego (referrers) e país.

## 5. Palavras-chave escolhidas

| Idioma | Alvo principal | Páginas |
| --- | --- | --- |
| PT | skills para Claude Code, convenções de código para IA, regras para Cursor, boas práticas Next.js com IA | início, /skills, /cli, /extensao, /pro |
| EN | Claude Code skills, AI coding agent rules, cursor rules generator, AGENTS.md | início, /skills, /cli, /pro |
| ES | skills para Claude Code, reglas para Cursor, convenciones de código para IA | início, /skills, /cli |

Os títulos e descrições ficam em `src/i18n/{pt,en,es}.ts` (`meta` e `seo`). Título até 60 caracteres, descrição até 155; `src/lib/seo.ts` corta o que passar.

## 6. O que o código já faz

- Canônica e hreflang (pt-BR, en, es, x-default) em toda página; `sitemap.xml` com as alternativas de idioma; `robots.txt` aponta para ele.
- JSON-LD: `Person` + `WebSite` em todas as páginas, `SoftwareApplication` grátis na home, `SoftwareApplication` do Pro (US$ 5, link da Agensi) em /pro, `BreadcrumbList` nas páginas de skill.
- Imagem de compartilhamento 1200×630 por página; `/llms.txt` com o resumo para buscadores de IA.
