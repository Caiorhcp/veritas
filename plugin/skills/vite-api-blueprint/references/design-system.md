# Design system

Construa nesta ordem e pare quando o produto tiver o que precisa. Cada nível usa só o nível
de baixo.

## 1. Tokens (`apps/web/src/index.css`)

**Papéis de cor, não nomes de cor.** Componentes dizem `bg-surface`, `text-muted`,
`bg-accent`; nunca `bg-blue-600` nem um hex.

| Orçamento | Papéis | Uso |
| --------- | ------ | --- |
| 60% | `bg`, `surface`, `border` | página, cards, divisórias |
| 30% | `fg`, `muted` | texto, ícones, texto secundário |
| 10% | `accent`, `on-accent` | a única ação principal da tela, links, anel de foco |
| estados | `danger` (+ `success`, `warning` quando precisar) | erros, ações destrutivas |

Os 10% são um orçamento: se uma tela tem três botões de destaque, dois deles são secundários.

**Claro e escuro numa declaração só.** Cada token de cor é `light-dark(<claro>, <escuro>)`
dentro do `@theme`. `:root { color-scheme: light dark }` segue o sistema; `data-theme="light|dark"`
no `<html>` força um (a store de tema do Zustand define). O build do Tailwind (Lightning CSS)
converte `light-dark()` em variáveis controladas por essas regras de `color-scheme`, então
navegadores mais antigos têm o mesmo resultado. Defina as cores em OKLCH; confira o contraste:
texto 4,5:1, texto grande e bordas de UI 3:1, nos dois temas.

**Tipografia.** Uma família (`--font-sans`), a escala padrão do Tailwind. `text-sm` para a
moldura da interface, `text-base` para corpo e inputs (16px evita o zoom do iOS), `text-2xl`
para títulos de página. No máximo três tamanhos e dois pesos por tela.

**Espaçamento.** A grade de 4px do Tailwind (`--spacing: 0.25rem`). Use os passos 1, 2, 3, 4,
6, 8, 12, 16. Nada de valores arbitrários (`p-[13px]`).

**Raios e elevação.** `--radius-control` (inputs, botões), `--radius-card` (cards, diálogos).
Uma sombra só, para sobreposições; superfícies se separam com `border`.

## 2. Atoms (`components/atoms/`)

Button, Input, Label e, quando precisar, Textarea, Select, Checkbox, Badge, Spinner, Icon.

Contrato de todo atom interativo:
- elemento nativo (`<button>`, `<input>`), todas as props nativas repassadas
  (`ComponentProps<"button">`), `ref` funciona (o React 19 passa como prop);
- alvo `min-h-11` (44px); contorno `focus-visible` visível em `accent`;
- `disabled` parece desabilitado e não é clicável; estado inválido vem de `aria-invalid`;
- variantes num mapa pequeno (`primary | secondary | ghost | danger`), não em props booleanas.

## 3. Molecules (`components/molecules/`)

FormField (Label + Input + erro com `aria-describedby`), ThemeToggle, SearchBox, EmptyState.
Ainda sem domínio: sem chamadas à API, sem importar features.

## 4. Organisms (`features/<x>/`)

ProjectForm, ProjectList, AuthForm. Têm os hooks de dados e as palavras do domínio. Um
organismo de lista renderiza quatro estados: carregando, erro (`role="alert"`), vazio (com a
próxima ação) e dados.

## 5. Templates (`components/templates/`)

AppShell: skip link, cabeçalho com um slot `actions`, `<main id="main">` com largura máxima e
um `<Outlet />`. Templates recebem slots (`actions`, `aside`), nunca importam componentes de feature.

## 6. Pages (`pages/`)

Compõem um template e organismos; um `h1`; nenhuma lógica além de ler params da rota.

## Contrato de acessibilidade

- Todo input tem `<label>`; erros ligados com `aria-describedby`; o primeiro erro recebe foco
  no submit (o React Hook Form faz isso com `shouldFocusError`, ligado por padrão).
- Erros assíncronos anunciados com `role="alert"`; texto de carregamento em vez de um spinner mudo.
- Botões só com ícone têm `aria-label`; botões destrutivos dizem o alvo (`aria-label="Delete Website"`).
- Teclado: tudo alcançável com Tab, foco visível, Esc fecha sobreposições, o foco volta para quem abriu.
- Respeite `prefers-reduced-motion` em qualquer animação além de transição de cor.

## Checklist

- [ ] Nenhuma cor crua, hex, tamanho de fonte ou espaçamento arbitrário em componentes (`grep -rE "#[0-9a-f]{3,6}|\[[0-9]+px\]" src/components src/features`)
- [ ] O destaque aparece no máximo uma vez como botão preenchido por tela
- [ ] Contraste conferido em claro e escuro para texto, texto secundário, bordas e destaque
- [ ] Todo atom interativo: alvo de 44px, estilo focus-visible, estados desabilitado e inválido
- [ ] Toda lista: estados carregando, vazio, erro e dados
- [ ] O skip link funciona; um `h1` por página; títulos em ordem
- [ ] O botão de tema alterna sistema → claro → escuro e persiste
- [ ] Capturas do login e da página principal em claro e escuro, em 375px e 1280px
