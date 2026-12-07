# Metadados, sitemap e robots por stack

## Padrões

| Elemento | Página de unidade | Home (uma unidade só) | Página de serviço |
|---|---|---|---|
| Título (≈ 50–60 caracteres) | `<Serviço> <no/na/em> <Bairro>, <Cidade> \| <Marca>` | `<Serviço principal> em <Cidade> \| <Marca>` | `<Serviço> em <Cidade ou região> \| <Marca>` |
| Meta description (≈ 140–160 caracteres) | O que a unidade oferece + um detalhe local concreto + ação ("Aberto aos sábados. Agende pelo WhatsApp.") | A mesma ideia para o negócio | Benefício do serviço + onde é oferecido |
| H1 | `<Serviço/categoria> <no/na/em> <Bairro>, <Cidade>` | `<Serviço principal> em <Cidade>` | `<Serviço> em <Cidade>` |

A preposição muda com o lugar ("no Cambuí", "na Vila Industrial", "em Barão Geraldo"): guarde uma frase de lugar pronta em cada unidade (`local: "no Cambuí, Campinas"`) em vez de montar na hora. Os tamanhos orientam a exibição, não são regra; o Google pode reescrever título e snippet. Todo título e toda description são únicos no site.

## Next.js (App Router)

```tsx
// app/unidades/[slug]/page.tsx
import type { Metadata } from "next";
import { unidades } from "@/data/unidades";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const u = unidades.find((x) => x.slug === slug);
  if (!u) return {};
  return {
    title: `${u.servicoPrincipal} ${u.local} | ${u.marca}`,
    description: u.metaDescription, // escrita para cada unidade, não gerada por modelo
    alternates: {
      canonical: `/unidades/${u.slug}`, // resolvido a partir do metadataBase
      // languages: { "pt-BR": `/unidades/${u.slug}`, "es": `/es/sedes/${u.slug}` }, // só com variantes reais
    },
    openGraph: { title: `${u.nome} — ${u.cidade}`, url: `/unidades/${u.slug}`, images: u.imagem ? [u.imagem] : [] },
  };
}
```

Defina `metadataBase` no `app/layout.tsx` com o host canônico (de uma variável de ambiente ou constante que o projeto já tenha; se não existir, crie e diga no relatório), para canonicals relativos virarem absolutos no host de produção. No mesmo layout: `<html lang="pt-BR">`.

Se já existe `public/robots.txt`, edite ele; não crie `app/robots.ts` ao lado (os dois responderiam por `/robots.txt`). Vale o mesmo para `public/sitemap.xml` e `app/sitemap.ts`.

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { unidades } from "@/data/unidades";
import { SITE } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE },
    { url: `${SITE}/unidades` },
    ...unidades.map((u) => ({ url: `${SITE}/unidades/${u.slug}`, lastModified: u.atualizadoEm })),
  ];
}
```

```ts
// app/robots.ts
import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE}/sitemap.xml` };
}
```

Pages Router: `<title>`, `<meta name="description">` e `<link rel="canonical">` com `next/head` em cada página; sitemap por script de build ou `getServerSideProps` em `pages/sitemap.xml.ts`.

## Vite + React (SPA)

O React 19 leva para o `<head>` os `<title>`, `<meta>` e `<link>` renderizados em qualquer ponto da árvore. No React 18, use o gerenciador de head que o projeto já tiver (por exemplo `react-helmet-async`); confira o `package.json` antes.

```tsx
// dentro de PaginaUnidade (React 19)
<title>{`${u.servicoPrincipal} ${u.local} | ${u.marca}`}</title>
<meta name="description" content={u.metaDescription} />
<link rel="canonical" href={`${import.meta.env.VITE_SITE_URL}/unidades/${u.slug}`} />
```

Sem pré-renderização, robô que não executa JavaScript só vê o título do `index.html`. Pré-renderize as rotas de unidade e confira que cada HTML gerado tem título e canonical próprios. Ponha `lang="pt-BR"` no `index.html`.

Sitemap e robots: gere `public/sitemap.xml` a partir dos dados das unidades num script pequeno rodado antes do `vite build`, e mantenha `public/robots.txt` estático com a linha `Sitemap:`.

## Django com templates

```django
{# base.html #}
<html lang="{{ LANGUAGE_CODE|default:'pt-br' }}">
<head>
  <title>{% block title %}{{ nome_do_site }}{% endblock %}</title>
  <meta name="description" content="{% block meta_description %}{% endblock %}">
  <link rel="canonical" href="{% block canonical %}{{ site_url }}{{ request.path }}{% endblock %}">
  {% block extra_head %}{% endblock %}
</head>
```

```django
{# unidades/detalhe.html #}
{% block title %}{{ unidade.servico_principal }} {{ unidade.local }} | {{ marca }}{% endblock %}
{% block meta_description %}{{ unidade.meta_description }}{% endblock %}
{% block canonical %}{{ site_url }}{% url 'detalhe_unidade' unidade.slug %}{% endblock %}
```

`site_url` vem de um context processor que lê `settings.SITE_URL`; usar `request.path` deixa parâmetros de campanha fora do canonical. Sitemap: `django.contrib.sitemaps`, com uma classe `Sitemap` cujo `items()` devolve as unidades e `location()` devolve `get_absolute_url()`; ligue em `urls.py`. Robots: arquivo estático ou `TemplateView` com `content_type="text/plain"`.
