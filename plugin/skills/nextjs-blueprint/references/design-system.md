# Design system: de tokens a páginas

Construa de baixo para cima e nunca pule um nível. Um componente só usa tokens e
componentes de níveis abaixo dele. O `src/app/globals.css`, `components/atoms/` e
`components/molecules/` do starter são a implementação de referência.

## Passo 1. Papéis de cor (60-30-10)

Nomeie cores pela função, nunca pelo matiz: `bg`, `surface`, `muted`, `border`, `fg`,
`fg-muted`, `primary`, `primary-hover`, `on-primary`, `danger`, `on-danger`, `focus`.
Acrescente `success` e `warning` só quando uma tela precisar.

- **60%** de qualquer tela é `bg`/`surface`, **30%** é texto, bordas e preenchimentos
  neutros, **10%** é `primary`. Se uma captura mostra mais cor de marca que isso, o
  primary está sendo usado como enfeite; devolva-o para a única ação principal da tela.
- Escreva valores em `oklch()`: a luminosidade é perceptual, então o tema escuro é quase
  só inverter a luminosidade mantendo o matiz.
- Contraste: texto corrido ≥ 4,5:1 sobre o fundo, texto grande e bordas de UI ≥ 3:1.
  Confira cada par `on-*` nos dois temas com um verificador de contraste e anote as
  razões num comentário.

## Passo 2. Claro e escuro

Valores crus em `:root`, sobrescritos em `@media (prefers-color-scheme: dark)` sob
`:root:not([data-theme="light"])`, e de novo sob `[data-theme="dark"]` para a troca
manual. Depois o `@theme inline` mapeia para nomes do Tailwind
(`--color-surface: var(--surface)`), e os componentes escrevem `bg-surface`, nunca `dark:`.
Um seletor de tema só define `data-theme` no `<html>` e guarda a escolha num cookie, assim
o servidor já renderiza o tema certo sem piscar.

## Passo 3. Tipo, espaço, forma

- **Escala tipográfica**: uma base (16px) e uma razão (1,25 para apps, 1,333 para
  marketing). Seis degraus bastam (`sm` a `3xl`). Cada tamanho tem a própria altura de
  linha; texto longo 1,5–1,6, títulos 1,1–1,3. Medida do texto 60–75 caracteres (`max-w-prose`).
- **Espaçamento**: grade de 4px via `--spacing: 0.25rem`. Use 4, 8, 12, 16, 24, 32, 48, 64.
  O espaço dentro de um grupo é menor que o espaço entre grupos.
- **Raio e sombra**: três raios, duas sombras. Mais opções viram inconsistência.
- **Fontes**: `next/font` no layout raiz, exposta como variável CSS, no máximo duas famílias.

Pronto quando: o `globals.css` é o único lugar com cores, tamanhos e sombras crus, e
`grep -rE "#[0-9a-fA-F]{3,6}|\[[0-9]+px\]" src/components src/features` não acha nada.

## Passo 4. Atoms

As menores peças, sem conhecimento de domínio: `Button`, `Input`, `Label`, `Textarea`,
`Select`, `Checkbox`, `Badge`, `Spinner`, `VisuallyHidden`.

Contrato de todo atom:
- estende as props do elemento nativo (`ComponentProps<"button">`) e as repassa;
- uma prop `variant` escolhe a aparência, sem pilhas de flags booleanas;
- contorno `focus-visible` usando `focus`, nunca `outline-none` sozinho;
- alvos interativos de pelo menos 44×44px (`min-h-11`);
- `disabled` e `aria-invalid=true` estilizados (`aria-[invalid=true]:border-danger`).

## Passo 5. Molecules

Dois ou mais atoms com uma função: `FormField` (label + input + dica + erro, ligados com
`htmlFor`, `aria-describedby`, `aria-invalid`), `SubmitButton` (lê `useFormStatus`),
`SearchBox`, `EmptyState`. Molecules recebem dados por props e nunca buscam.

## Passo 6. Organisms

Seções com propósito reconhecível: `SiteHeader`, `DataTable`, `ProjectForm`. As
compartilhadas e sem domínio moram em `components/organisms/`; as que conhecem um domínio
moram em `features/<x>/components/`. Organisms podem ser Server Components que recebem
dados, ou client components que chamam uma action.

## Passo 7. Templates e páginas

Templates são layouts sem dados (`AppShell` com navegação, cabeçalho e slot principal; o
`layout.tsx` de um grupo de rotas muitas vezes é o template). Páginas em `app/` buscam
dados, escolhem um template e passam os dados adiante. Um arquivo de página fica curto; se
ganhar lógica, essa lógica pertence a um service.

## Contrato de acessibilidade (todos os níveis)

- Um `<h1>` por página, títulos em ordem, landmarks (`header`, `nav`, `main`).
- Todo input tem um rótulo visível; erros são texto, não só cor, e são anunciados
  (`role="alert"` ou `aria-live="polite"` na região de erro).
- Tudo funciona pelo teclado; o foco é visível e nunca fica preso, exceto em diálogos,
  que devolvem o foco ao fechar.
- Respeite `prefers-reduced-motion` em qualquer animação além de uma transição de cor.
- Imagens: `alt` com significado, ou `alt=""` quando decorativas.

## Checklist

- [ ] Papéis de cor definidos para claro e escuro; razões de contraste anotadas em cada par.
- [ ] Primary usado em uma ação principal por tela (o 60-30-10 se mantém nas capturas).
- [ ] Escala tipográfica, espaçamento de 4px, 3 raios, 2 sombras; nenhum valor cru fora do `globals.css`.
- [ ] Cada atom cumpre o contrato acima; cada molecule liga seus atributos ARIA.
- [ ] Nenhum prefixo `dark:` nos componentes.
- [ ] Passada de teclado em todas as páginas; passada de leitor de tela na jornada principal.
- [ ] Capturas das páginas principais em claro e escuro, com 375px e 1280px de largura.
