# Design system em templates Django

## Passo 1: tokens (`assets/css/app.css`)

Todo elemento visual começa como token no `@theme` do Tailwind v4. Templates e CSS de
componente usam só tokens.

- **Papéis de cor, não matizes.** `surface`, `raised` (cerca de 60% da tela), `fg`, `muted`,
  `line` (cerca de 30%: texto e estrutura), `accent`, `on-accent`, `danger` (cerca de 10%:
  ação e estado). Se o accent cobre mais de um décimo da tela, ele deixa de apontar a
  próxima ação.
- **Claro e escuro numa declaração só**: cada papel é `light-dark(<claro>, <escuro>)`;
  `:root { color-scheme: light dark }` segue o sistema, `[data-theme="light|dark"]` força.
  O script inline do `base.html` aplica a escolha salva antes da pintura (com nonce para a
  CSP); `static/js/theme.js` alterna e guarda.
- **Contraste**: texto 4.5:1, texto grande e bordas de UI 3:1 contra a superfície, nos dois
  temas. Confira `muted` sobre `raised` e `on-accent` sobre `accent`.
- **Escala tipográfica**: os tamanhos padrão do Tailwind (`text-sm` … `text-2xl`) formam uma
  escala usável; escolha no máximo cinco para o app e use por papel (corpo, pequeno, h1,
  h2, h3).
- **Espaçamento**: o `--spacing` padrão é 4px; use a escala (`gap-2`, `p-4`), nunca valores
  arbitrários (`p-[13px]`).
- **Raios e tamanhos**: `--radius-control`; controles interativos com pelo menos 44px de
  altura (`min-height: 2.75rem`).

## Passo 2: atoms → molecules → organisms

| Nível | Mora em | Exemplos | Conhece o domínio? |
| ----- | ------- | -------- | ------------------ |
| atom | `templates/components/atoms/_x.html` + uma classe `.x` em `@layer components` | botão, badge, estilo de input, link | não |
| molecule | `components/molecules/` | campo de form (label + widget + ajuda + erro), caixa de busca | não |
| organism | `components/organisms/` | linha de projeto, navbar, tabela de um model | sim |
| page | `templates/<app>/` | listagem, detalhe, páginas de form; partials para o HTMX | sim |

Regras:

- Inclua com `with … only` e um contrato em `{% comment %}` (parâmetros, obrigatórios, uso).
- Componente nunca busca dados; a view entrega.
- Promova um fragmento a componente quando o segundo template precisar dele; até lá ele é
  um `{% partialdef %}` na própria página.
- Variantes são classes (`btn-primary`, `btn-ghost`, `btn-danger`), nunca cores por uso.
- Para estilizar o widget que o Django renderiza, mire nele pelo CSS da molecule
  (`.field input`), e os forms não precisam de `attrs={"class": …}`.

## Passo 3: contrato de acessibilidade por nível

- **Atoms**: contorno `:focus-visible` visível vindo do token accent; botão é `<button>`,
  link é `<a href>`; botão só com ícone tem `aria-label`.
- **Molecules**: `<label for>` em todo campo; texto de erro com `id="<auto_id>_error"`,
  ajuda com `id="<auto_id>_helptext"` (o `aria-describedby` do Django aponta para lá); erro
  é texto, não só borda vermelha.
- **Organisms**: listas são `<ul role="list">`; ações destrutivas dizem o que destroem
  (`aria-label="Delete {{ name }}"`) e pedem confirmação; regiões trocadas ficam em
  `aria-live="polite"`.
- **Pages**: um `<h1>`, landmarks (`header`, `nav`, `main`), link de pular para o conteúdo,
  `lang` no `<html>`. Só com teclado: toda ação alcançável e foco visível em cada passo.

## Passo 4: modo escuro e capturas

Alterne os dois temas em toda tela principal; faça uma captura de cada (Playwright:
`page.emulate_media(color_scheme="dark")`). Procure cores fixas, bordas invisíveis e anéis de
foco que somem sobre fundos accent.

## Checklist

- [ ] Todas as cores vêm de tokens de papel; nenhum hex em template ou CSS de componente
- [ ] O orçamento 60-30-10 se mantém nas telas principais
- [ ] Contraste conferido para todo par texto/superfície, no claro e no escuro
- [ ] No máximo cinco tamanhos de fonte, espaçamento na escala de 4px, nada arbitrário
- [ ] Todo componente tem comentário de contrato e é incluído `with … only`
- [ ] `csrf_token` passado a todo componente que renderiza form
- [ ] Alvos de 44px, foco visível, labels, `aria-describedby` nos erros
- [ ] Funciona sem JS (PRG) e com HTMX (partials) nas mesmas telas
- [ ] Nenhum `style=` inline nem script inline sem o nonce da CSP
- [ ] Capturas das telas principais no claro e no escuro revisadas
