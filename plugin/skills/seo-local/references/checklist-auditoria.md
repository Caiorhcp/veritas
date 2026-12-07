# Checklist de auditoria

Todo item recebe um status: **passou**, **falhou** (cite a prova: `arquivo:linha`, URL ou a tag exata) ou **não se aplica** (diga por quê). Busque antes de abrir arquivo e abra só as linhas que a busca apontar. Busque no repositório inteiro (dados de unidade costumam morar em `data/`, `lib/`, `components/` ou num app Django, não só nas páginas), excluindo `node_modules`, `.next`, `dist`, `build`, `staticfiles`, `.venv`, arquivos de lock e bundles minificados. Os caminhos dos comandos abaixo são ponto de partida, não limite.

Os comandos usam ripgrep (`rg`). Sem ele, use a ferramenta de busca do próprio agente ou `grep -rn` com as mesmas exclusões.

## A. Dados das unidades

| # | Verificação | Como | Falha quando |
|---|---|---|---|
| A1 | Fonte única das unidades | `rg -n -i "endere\|telefone\|whatsapp\|cep\|tel:\|streetAddress" .` | O mesmo endereço ou telefone está digitado em mais de um arquivo |
| A2 | NAP idêntico em todo lugar | Junte cada ocorrência de nome, endereço e telefone e compare caractere a caractere (a formatação do telefone pode mudar, os dígitos não) | Qualquer dígito, nome de rua, número ou complemento diferente entre rodapé, contato, página de unidade e JSON-LD |
| A3 | Telefone clicável e com DDI na marcação | `rg -n "tel:\|wa.me" .` | Página de unidade sem link `tel:`; `telephone` do JSON-LD sem `+55` |
| A4 | Horário presente e coerente | Compare texto da página, `openingHoursSpecification` e o que a pessoa diz que está no Perfil | Ausente, ou diferente do Perfil |

## B. Páginas e URLs

| # | Verificação | Como | Falha quando |
|---|---|---|---|
| B1 | Uma página indexável por unidade física | Next App Router: `app/**/[slug]/page.tsx` e `generateStaticParams`; Pages Router: `pages/**/[slug].tsx` e `getStaticPaths`; Vite: lista de rotas; Django: `urls.py` + view + template | Unidades só listadas numa página "Contato", ou num seletor em JavaScript sem URL própria |
| B2 | Páginas de unidade não são quase iguais | Compare o texto renderizado de duas unidades (ou template + dados) e aplique o teste de `paginas-de-unidade.md` | Só muda o nome da cidade ou o endereço |
| B3 | Página de cidade sem unidade tem razão de existir | Para cada página "atendemos em X": o negócio atende lá de verdade? A página diz algo que só vale lá? | Cidades não atendidas, ou páginas que só trocam o nome da cidade (risco de doorway) |
| B4 | URLs limpas e estáveis | Olhe os slugs | Unidade por query string (`?cidade=`), ID no lugar de slug, mistura de maiúsculas e acentos, mais de uma URL por unidade |
| B5 | Página de unidade alcançável por link | Busque links para cada slug no menu, rodapé, índice de unidades e páginas de serviço | Página que só aparece no sitemap |

## C. Títulos, meta e cabeçalhos

| # | Verificação | Como | Falha quando |
|---|---|---|---|
| C1 | `<title>` único por página, com serviço e lugar | Next App Router: `rg -n "export const metadata\|generateMetadata" .`; Pages Router e Vite: `rg -n "<title>\|<Head>\|Helmet" .`; Django: `rg -n "block title" .` | Mesmo título em várias páginas, título de unidade sem a cidade, ou título só no layout raiz |
| C2 | Meta description por página | Mesmas buscas, procurando `description` | Ausente ou igual entre unidades |
| C3 | Um único H1 por página, com serviço e lugar | `rg -n "<h1" .` | Nenhum ou vários H1; H1 só com a marca na página de unidade |
| C4 | Idioma declarado | `<html lang=` em `app/layout.tsx`, `index.html`, `base.html` | Ausente ou errado (`en` num site em português; o certo é `pt-BR`) |

## D. Dados estruturados

| # | Verificação | Como | Falha quando |
|---|---|---|---|
| D1 | JSON-LD em cada página de unidade | `rg -n "application/ld\+json" .` | Ausente, ou só na home com todas as unidades num objeto só |
| D2 | Tipo mais específico | Leia o `@type` | `LocalBusiness` genérico quando existe subtipo (`MedicalBusiness`, `MedicalClinic`, `Dentist`, `Restaurant`, `AutoRepair`...). Confira os subtipos em [schema.org/LocalBusiness](https://schema.org/LocalBusiness) |
| D3 | Propriedades obrigatórias para o Google | `name` e `address` (PostalAddress com o máximo de campos) | Falta qualquer uma |
| D4 | Propriedades recomendadas pelo Google | `url` (a URL da própria unidade), `telephone` com DDI, `geo` (latitude e longitude com 5 casas ou mais), `openingHoursSpecification`, `image`, `priceRange` (menos de 100 caracteres) | Ausência é achado Médio; valor errado é Alto |
| D5 | JSON válido e igual ao conteúdo visível | Faça o parse e compare com o texto da página | Erro de parse, ou o JSON-LD diz algo que a página não mostra |
| D6 | Sem avaliação autopromocional | `rg -n "aggregateRating\|\"review\"" .` | `aggregateRating` ou `review` na marcação do próprio negócio |
| D7 | Presente na primeira resposta | Busca ao vivo sem JavaScript (ou confirme que é Server Component ou template do servidor) | JSON-LD injetado só depois do JavaScript no navegador |

Peça para a pessoa validar uma URL de unidade no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) e no [Schema Markup Validator](https://validator.schema.org/) (ou faça você, se tiver acesso à web) e anote em "Verificações ao vivo".

## E. Rastreamento e indexação

| # | Verificação | Como | Falha quando |
|---|---|---|---|
| E1 | robots.txt libera as unidades e aponta o sitemap | Next: `app/robots.ts` ou `public/robots.txt`; Vite: `public/robots.txt`; Django: view ou arquivo estático | `Disallow` cobrindo caminhos de unidade; sem linha `Sitemap:` |
| E2 | Sitemap com todas as unidades na forma canônica | Next: `app/sitemap.ts`; outros: gerador ou arquivo estático | Faltam unidades, URLs não canônicas, host de homologação |
| E3 | Canonical apontando para a própria página | `rg -n "canonical" .` | Ausente, apontando para a home, ou montado com o host errado |
| E4 | Nenhum noindex por engano | `rg -n -i "noindex\|robots:" .` e o cabeçalho `X-Robots-Tag` ao vivo | `noindex` em página de produção |
| E5 | hreflang só se houver variante real de idioma ou região | `rg -n "hreflang\|alternates" .` | Variantes sem hreflang, hreflang apontando para página inexistente, ou sem link de volta |
| E6 | Um host só | Ao vivo: `http://`, `https://`, com e sem `www` redirecionam (301) para um host | Mais de um host responde 200 |

## F. Específico de SPA (Vite/React)

| # | Verificação | Falha quando |
|---|---|---|
| F1 | Conteúdo da unidade no HTML da primeira resposta | `index.html` com `<div id="root">` vazio e nenhuma pré-renderização das rotas de unidade |
| F2 | Título e meta por rota | Título definido só no `index.html` |
| F3 | 404 de verdade | Rota inexistente responde 200 com a casca do app (soft 404) e sem `noindex` |

Correções, da preferida para a última: pré-renderizar as rotas de unidade no build (um HTML estático por rota), migrar para um framework com SSR/SSG, ou, em último caso, manter renderização no navegador e registrar o risco. O Google executa JavaScript, mas HTML pronto na primeira resposta tira a dependência da fila de renderização e funciona para outros robôs.

## G. Desempenho no celular (dados de campo primeiro)

| # | Verificação | Falha quando |
|---|---|---|
| G1 | LCP, INP e CLS no percentil 75 no celular | Acima dos limites de "bom" em [web.dev/articles/vitals](https://web.dev/articles/vitals?hl=pt-br) (LCP 2,5 s, INP 200 ms, CLS 0,1) |
| G2 | Elemento de LCP | Imagem principal com `loading="lazy"`, sem dimensões, ou sem formato moderno e tamanhos responsivos |
| G3 | Mapas incorporados | Iframe do Google Maps carregando logo no topo, em vez de sob clique ou abaixo da dobra |

A ordem de correção está em `tecnico.md`.

## H. Links internos

| # | Verificação | Falha quando |
|---|---|---|
| H1 | Página índice de unidades linkando todas | Não existe (com duas ou três unidades, a home e o rodapé podem fazer esse papel) |
| H2 | Serviço linka as unidades que o oferecem, e a unidade linka de volta | Link de mão única ou ausente |
| H3 | Texto do link descreve o destino ("Laboratório no Cambuí, Campinas") | "Clique aqui", ou o mesmo texto para todas as unidades |

## I. Pronto para medir

| # | Verificação | Falha quando |
|---|---|---|
| I1 | Propriedade do Search Console para o host canônico (pergunte) | Não existe ou ninguém sabe |
| I2 | Sitemap enviado no Search Console (pergunte) | Não enviado |
| I3 | Ligações e cliques em "como chegar" mensuráveis | Sem evento nos links `tel:`, WhatsApp e de rota (só se o projeto já usa analytics; não adicione rastreador sem o consentimento da pessoa e sem base legal na LGPD) |
