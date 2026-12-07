# Front-end: templates, HTMX, Alpine, Tailwind v4

## O ciclo da requisição

1. Toda tela funciona sem JavaScript: `<form method="post" action="…">` de verdade, POST →
   redirect → GET (PRG) no sucesso, a mesma página renderizada de novo com erros na falha.
2. O HTMX melhora: o mesmo form leva `hx-post`, `hx-target`, `hx-swap`. A view confere
   `request.htmx` (do `django-htmx`) e devolve um fragmento em vez de redirecionar.
3. O fragmento é um bloco `{% partialdef nome inline %}` da própria página, renderizado com
   `render(request, "app/pagina.html#nome", ctx)`. Um template, uma fonte da verdade; o
   teste garante que o fragmento não tem `<html`.

```python
context = {"form": form, "projects": selectors.projects_for(request.user)}
return render(request, f"{PAGE}#project-section" if request.htmx else PAGE, context)
```

## Regras que evitam os bugs de sempre

- **CSRF**: `<body hx-headers='{"X-CSRFToken": "{{ csrf_token }}"}'>` cobre toda requisição
  HTMX; os forms de verdade continuam com `{% csrf_token %}` para o caminho sem JS.
- **`include … only`** isola componentes e descarta o `csrf_token`: passe explicitamente
  (`with project=p csrf_token=csrf_token only`). O test client não confere CSRF, então teste
  a contagem de tokens no HTML, como faz o starter.
- **Status**: o htmx 2 não faz swap de respostas 4xx/5xx por padrão. Devolva 200 com os erros
  do form em falha de validação; use 4xx só quando nada deve ser trocado.
- **Alvos de swap**: `hx-target="closest li"` + `hx-swap="outerHTML"` para ações de linha; a
  view de exclusão devolve 200 vazio e a linha some.
- **Foco e anúncios**: envolva regiões trocadas em `aria-live="polite"`; depois de um swap
  que remove o elemento focado, mova o foco com um script estático pequeno que escuta
  `htmx:afterSwap` (sem `hx-on`), para a CSP continuar estrita.
- **Histórico**: use `hx-push-url="true"` só em navegação (filtros, paginação), e faça a URL
  empurrada renderizar a página inteira num GET normal.
- **Nada de lógica no template**: `if`/`for`/filtros só de exibição. Cálculo vai para o model,
  o selector ou o contexto da view. Template tag que consulta o banco é N+1 escondido.

## Alpine: quando e como

Use Alpine para estado que nunca precisa do servidor: menu, aba, diálogo, contador de
caracteres. Com a CSP do starter, carregue o build CSP (`@alpinejs/csp`) e registre os
componentes com `Alpine.data()` num arquivo estático; expressões inline que chamam métodos
funcionam, strings arbitrárias de JS não. Estado do servidor fica nas respostas do HTMX.

## Componentes: include simples ou django-cotton

| | `{% include "…" with … only %}` + `{% partialdef %}` | django-cotton |
| - | --- | --- |
| Dependência | nenhuma (o Django 6.0+ tem partials nativos) | pacote de terceiro e um template loader |
| Sintaxe | `{% include %}` com contrato documentado | `<c-button variant="ghost">…</c-button>` |
| Slots | um: passe HTML já renderizado, ou use `{% block %}` num layout | slots nomeados, repasse de atributos |
| Melhor para | bibliotecas pequenas, times que leem templates Django | bibliotecas grandes com slots em todo lugar |

**Padrão: include simples.** Escolha o cotton quando mais que um punhado de componentes
precisar de slots nomeados ou repasse de atributos (`hx-*` repassado a um botão). Registre
num ADR; misturar os dois estilos no mesmo projeto é o pior resultado.

Contrato no topo de todo componente:

```django
{% comment %}
Atom de botão.
Parâmetros: label (obrigatório); type "submit"|"button" (padrão submit);
            variant "primary"|"ghost"|"danger" (padrão primary).
Uso:        {% include "components/atoms/_button.html" with label="Save" only %}
{% endcomment %}
```

## Forms nos templates

- Rótulo e texto de ajuda no campo do model; rótulo específico de uma tela no `Meta` do form.
- Placeholder, autofocus e classes no template ou no CSS, não em `widget.attrs`.
- Renderize os campos pela molecule de campo (label, widget, ajuda, erro). O Django põe
  `aria-describedby` e `aria-invalid` nos widgets; os ids da molecule (`<auto_id>_helptext`,
  `<auto_id>_error`) batem com eles.
- Mostre `{{ form.non_field_errors }}`: erro de constraint que envolve vários campos cai ali.

## Tailwind v4 sem app Node

- `assets/css/app.css` é a entrada: `@import "tailwindcss";`, `@source` para `templates/` e
  `apps/` (nomes de classe no Python), tokens no `@theme`, componentes em `@layer components`.
- `npm run build` (o `@tailwindcss/cli`) escreve `static/css/app.css`; `npm run dev` observa.
  A saída fica no `.gitignore` e é gerada na CI e no estágio de assets do Dockerfile.
- Sem Node nenhum: o binário standalone do Tailwind ou o `django-tailwind-cli` geram a mesma
  saída; fixe a versão em qualquer caso.
- Nomes de classe precisam aparecer inteiros nos templates: `btn-{{ variant }}` só funciona
  porque `.btn-*` é CSS puro em `@layer components`, não utility gerada.

## JS de terceiros

O htmx é copiado do `node_modules` para `static/vendor/` pelo script de build e servido pelo
WhiteNoise com nome com hash. Sem CDN: a CSP continua `'self'` e as páginas funcionam
offline em dev.
