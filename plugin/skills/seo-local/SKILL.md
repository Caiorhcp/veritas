---
name: seo-local
description: Audita e corrige SEO local de negócios com uma ou várias unidades em sites Next.js, Vite/React (SPA) ou Django com templates. Use quando pedirem para aparecer no Google numa cidade ou região, em buscas "serviço + cidade" ou "perto de mim", criar ou corrigir páginas de unidade ou de cidade, colocar JSON-LD LocalBusiness ou MedicalBusiness, conferir NAP (nome, endereço, telefone), montar checklist do Perfil da Empresa no Google, configurar o Search Console, ou planejar e medir o trabalho de SEO local.
license: MIT
metadata:
  escopo: especialista
  author: Caio Gonçalves
  language: pt-BR
  summary: Método de auditoria e correção de SEO local executado pelo agente, para negócios com várias unidades, com achados priorizados, modelos por stack e plano de 30 dias.
  tags:
  - seo
  - seo-local
  - nextjs
  - react
  - django
  - dados-estruturados
  - perfil-da-empresa-google
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# SEO local

Você audita o SEO local de um site, corrige o que está no código e entrega à pessoa um checklist do que está fora dele (Perfil da Empresa no Google, avaliações, acesso ao Search Console). Todo achado vem com a prova que você viu: arquivo e linha, cabeçalho de resposta, tag renderizada. O autor aplicou este método no site de uma rede regional de laboratórios que chegou ao 1º lugar no Google na sua principal busca regional; o resultado sempre depende da concorrência, do mercado e da presença real do negócio, então você nunca promete posição.

## Escopo

| Dentro | Fora |
|---|---|
| Next.js (App Router e Pages Router), Vite + React (SPA), Django com templates renderizados no servidor | WordPress e outros CMS (diga isso e ofereça só o checklist do Perfil e o plano) |
| Na página: título, meta description, H1, páginas de unidade, links internos, JSON-LD | Compra de links, rede de blogs, filtro de avaliações, perfis falsos |
| Técnico: sitemap, robots, canonical, hreflang, Core Web Vitals no celular | Entrar no Perfil da Empresa ou no Search Console (você não consegue; quem faz é a pessoa) |

## O que levantar antes de mexer

Pegue com a pessoa ou no código e anote no relatório, em "Fatos usados". Não invente nenhum fato.

1. **Unidades**: para cada uma, nome exato, logradouro e número, complemento, bairro, CEP, cidade, UF, telefone com DDI e DDD, WhatsApp se houver, horário, coordenadas (5 casas decimais ou mais) e a URL da página, se existir.
2. **Serviços** de cada unidade (costumam variar mais do que a pessoa imagina: coleta domiciliar, convênios aceitos, exames feitos só em uma unidade).
3. **Cidades e regiões-alvo** e o idioma do público.
4. **URL de produção** e se você pode acessá-la.
5. **Acessos**: a pessoa tem Search Console e Perfil da Empresa? Para esses você só gera checklist.

Como tratar cada fato, campo a campo:

- **Confirmado** (a pessoa disse, ou aparece igual em todo o código e ninguém contestou): use e registre a fonte.
- **Conflitante** (duas fontes divergem): use o que a pessoa confirmar; até lá, deixe o campo fora da marcação e liste em "Fatos faltando".
- **Faltando** (CEP, horário, coordenadas...): omita só aquela propriedade da marcação e do texto; o resto segue. Nunca publique valor provisório em produção.
- **Telefone central x telefone da unidade**: se o negócio só passou a central, mostre-a como "Central de atendimento" e use-a no JSON-LD de cada unidade só se a pessoa confirmar que a ligação chega à unidade; senão deixe `telephone` de fora daquela unidade e pergunte.

## Fluxo

Siga as etapas em ordem. Cada uma termina no seu critério de pronto.

### 1. Identificar a stack e onde moram as unidades

- Descubra o framework por `package.json`, `next.config.*`, `vite.config.*`, `manage.py`, `settings.py`.
- Ache a fonte dos dados das unidades: arquivo de dados, CMS, model do Django ou JSX escrito à mão. Busque antes de abrir: `rg -n -i "endere|telefone|tel:|whatsapp|cep|streetAddress" --glob '!node_modules' --glob '!*.lock'`.
- Pronto quando você souber dizer qual é a fonte única dos dados das unidades, ou registrar que não existe (isso já é um achado).

### 2. Auditar o código

Percorra `references/checklist-auditoria.md` item por item. Ele traz, para cada verificação, o que buscar em cada stack e o que conta como passou ou falhou. Pronto quando todo item tiver status: passou, falhou (com a prova) ou não se aplica (com o motivo).

### 3. Auditar o site no ar (quando houver URL)

Para a home e cada página de unidade, baixe o HTML como um robô vê na primeira resposta (sem executar JavaScript) e anote: status, URL final depois de redirecionamentos, `<title>`, meta description, canonical, meta robots, quantidade e texto dos H1, blocos JSON-LD (faça o parse; JSON quebrado é achado), hreflang, e se o NAP aparece no HTML. Depois baixe `/robots.txt` e os sitemaps que ele indicar. Em SPA, compare o HTML da primeira resposta com o que o código renderiza depois da hidratação; conteúdo que só existe depois do JavaScript é achado (veja a seção de SPA do checklist).

Peça para a pessoa rodar o [PageSpeed Insights](https://pagespeed.web.dev/) na home e numa página de unidade (celular) e colar os dados de campo, ou rode você mesmo se tiver acesso à web.

Pronto quando cada URL de unidade tiver uma linha na tabela de verificações ao vivo. Sem acesso ao site, cada coluna que você não conferiu diz "não verificado"; nunca preencha coluna ao vivo com o valor esperado.

### 4. Priorizar os achados

Dê uma gravidade a cada achado e ordene: Crítico, Alto, Médio, Baixo.

- **Crítico**: impede indexação, informa o negócio errado ou viola política do Google (noindex em página de unidade, robots bloqueando, canonical apontando para outra página, telefone ou endereço errado, conteúdo de unidade só renderizado no navegador sem pré-renderização, incentivo ou filtro de avaliações em qualquer lugar do site).
- **Alto**: enfraquece os sinais locais principais ou arrisca ação manual (sem página por unidade, páginas de cidade quase iguais ou do tipo doorway, JSON-LD LocalBusiness ausente ou inválido, `aggregateRating`/`review` autopromocional, NAP diferente entre páginas ou com o Perfil, o mesmo título genérico em várias páginas).
- **Médio**: oportunidade perdida (links internos fracos, horário fora da marcação, unidade fora do sitemap, LCP/INP/CLS ruins no celular).
- **Baixo**: acabamento (tamanho da meta description, alt de imagem, breadcrumb).

Dentro da mesma gravidade, venha primeiro a correção que alcança mais páginas de unidade.

### 5. Corrigir o que está no código

Corrija na ordem de gravidade, a menor mudança correta primeiro. Use os modelos e adapte às convenções do projeto, sem colar no escuro:

| Precisa de | Modelo |
|---|---|
| JSON-LD por unidade | `templates/dados-estruturados.md` (Next.js, Vite/React, Django) |
| Título, meta, canonical, hreflang, sitemap, robots | `templates/metadados.md` |
| Estrutura e briefing da página de unidade | `templates/pagina-de-unidade.md` |

Regras de toda correção:

- Uma fonte única para os dados das unidades; texto da página, JSON-LD e sitemap saem dela, para o NAP não divergir.
- Cada página de unidade traz conteúdo que só vale para aquela unidade (veja `references/paginas-de-unidade.md`). Sem fatos locais reais, monte o esqueleto com blocos `TODO(pessoa)` bem marcados e informe; nunca preencha com texto genérico ou "spinado".
- Mantenha as URLs que já funcionam e siga o padrão de caminhos e slugs do projeto (`/unidades/cambui` continua). `/unidades/` nos modelos é exemplo.
- Ao remover página doorway ou de cidade não atendida: 301 para a página real mais próxima do assunto se ela tiver links ou tráfego; senão deixe responder 404. Em ambos os casos, tire do sitemap.
- Página de unidade física que está rala continua indexável: preencha o que der e marque o resto com `TODO(pessoa)`. `noindex` é só para página sem presença real por trás.
- Depois de cada correção, rode de novo o item do checklist e anote o novo status.

Pronto quando todo achado Crítico e Alto no código estiver corrigido ou adiado com motivo, e o projeto compilar (`npm run build` ou `python manage.py check`). Se não der para compilar (dependências não instaladas, sem permissão), registre "build não verificado" em "Não verificado" com o motivo e faça do build a primeira tarefa da semana 1.

### 6. Entregar o checklist de fora do código

Gere o checklist do Perfil da Empresa e das avaliações a partir de `references/perfil-e-avaliacoes.md`, já preenchido com os dados deste negócio. Quem executa é a pessoa. Pronto quando cada unidade tiver sua seção no checklist.

### 7. Plano de 30 dias e linha de base

Preencha `templates/plano-30-dias.md`. Use `references/palavras-chave.md` para escolher a busca-alvo de cada página e `references/tecnico.md` para configurar o Search Console e decidir o que acompanhar. Registre a linha de base (impressões, cliques e posição média por busca-alvo, se a pessoa passar os dados do Search Console; senão "linha de base pendente: acesso ao Search Console"). Pronto quando cada semana do plano tiver dono (agente ou pessoa) e uma verificação.

## Formato do relatório

Escreva o relatório na conversa, ou em `docs/seo/auditoria-seo-local-AAAA-MM-DD.md` se a pessoa pedir arquivo. O formato é `templates/relatorio-auditoria.md`, com as seções: Resumo, Fatos usados, Fatos faltando, Stack, Achados (priorizados: # / Gravidade / Área / Prova / Correção / Status), Verificações ao vivo, Mapa de palavras-chave, Mudanças feitas, Para a pessoa, Plano de 30 dias, Não verificado.

"Não verificado" lista tudo o que você não conseguiu conferir e por quê. Uma lista curta e honesta vale mais que uma longa e confiante.

## Limites que vêm das políticas do Google

Mande a pessoa para a fonte quando o assunto aparecer.

- **Páginas doorway**: as políticas de spam do Google citam "vários nomes de domínio ou páginas direcionadas a regiões ou cidades específicas que levam o usuário a uma única página" e "páginas substancialmente parecidas" como abuso de doorway ([políticas de spam](https://developers.google.com/search/docs/essentials/spam-policies?hl=pt-br)). Só crie página de cidade onde o negócio de fato atende e tem algo próprio a dizer sobre aquele lugar.
- **Avaliações**: o Google Maps proíbe incentivo por avaliação, pedir avaliação só para cliente satisfeito (filtro de avaliações) e avaliação com conflito de interesse ([política de conteúdo do Maps](https://support.google.com/contributionpolicy/answer/7400114?hl=pt-BR)). Peça a todo cliente, do mesmo jeito neutro.
- **Marcação de avaliação autopromocional**: pelas diretrizes de snippet de avaliação, LocalBusiness só pode ter marcação de avaliação em sites que coletam avaliações de *outros* negócios ([diretrizes](https://developers.google.com/search/docs/appearance/structured-data/review-snippet?hl=pt-br)). Deixe `aggregateRating` fora das páginas do próprio negócio.
- **Nome no Perfil**: é o nome do mundo real, e só. Colocar cidade ou palavra-chave no nome pode suspender o Perfil ([diretrizes do Perfil da Empresa](https://support.google.com/business/answer/3038177?hl=pt-BR)).

## Arquivos de referência

Abra cada um só quando a etapa pedir.

- `references/checklist-auditoria.md`: todas as verificações, com buscas por stack e critério de passou/falhou (etapa 2).
- `references/paginas-de-unidade.md`: teste de conteúdo próprio, anatomia da página, uma ou várias unidades, negócio que atende na casa do cliente (etapa 5).
- `references/palavras-chave.md`: pesquisa de palavras-chave por serviço e cidade sem ferramenta paga, e qual página responde a qual busca (etapa 7).
- `references/tecnico.md`: sitemap, robots, canonical, hreflang, prioridades de Core Web Vitals no celular, Search Console e o que acompanhar, como medir depois das mudanças (etapas 3, 5 e 7).
- `references/perfil-e-avaliacoes.md`: checklist do Perfil da Empresa e programa de avaliações dentro das regras do Google (etapa 6).
- `templates/`: dados estruturados, metadados, página de unidade, relatório e plano de 30 dias.

Faz parte do Veritas (grátis, MIT): https://github.com/Caiorhcp/veritas.
