# Dados estruturados por unidade (JSON-LD)

Um bloco JSON-LD por página de unidade, descrevendo só aquela unidade. Caminhos (`/unidades/`), slugs e nomes de campo abaixo são exemplo: use as rotas, os slugs e o idioma do projeto. Os valores saem da fonte única de dados das unidades, nunca digitados duas vezes. Depois do deploy, valide uma página no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) e no [Schema Markup Validator](https://validator.schema.org/).

As propriedades aceitas pelo Google para LocalBusiness estão na [documentação de LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business?hl=pt-br): `name` e `address` são obrigatórias; `url`, `telephone`, `geo` (5 casas decimais ou mais), `openingHoursSpecification`, `image`, `priceRange` (menos de 100 caracteres) e `department` são recomendadas. A documentação também recomenda os campos de Organization para a marca.

## Formato dos dados

```ts
// src/data/unidades.ts (ou CMS / model Django com os mesmos campos)
// Campos com ? podem ser desconhecidos no começo: fique sem eles na saída, nunca com valor provisório.
export type Unidade = {
  slug: string;                 // "campinas-cambui"
  nome: string;                 // nome da fachada, igual ao do Perfil
  tipo: string | string[];      // tipo schema.org mais específico, ex.: "MedicalBusiness"
  logradouro: string;           // "Rua das Flores, 120 - Cambuí"
  cidade: string; uf: string; cep?: string; pais: string; // "BR"
  telefone?: string;            // "+55 19 0000-0000"; sem confirmação, fica de fora
  lat?: number; lng?: number;   // 5 casas decimais ou mais
  horarios?: { dias: string[]; abre: string; fecha: string }[]; // dias em inglês do schema.org: "Monday".."Sunday"
  imagem?: string;              // URL absoluta de foto real da unidade
  mapsUrl?: string;             // URL da unidade no Google Maps
};
```

## Montagem (independe de framework)

```ts
// lib/seo.ts  (Vite: leia import.meta.env.VITE_SITE_URL em vez de process.env)
// Pegue o host canônico de onde o projeto já guarda; melhor quebrar o build do que publicar "undefined/...".
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? (() => { throw new Error("NEXT_PUBLIC_SITE_URL não definida"); })();

export function unidadeJsonLd(u: Unidade, site: string) {
  return {
    "@context": "https://schema.org",
    "@type": u.tipo,
    "@id": `${site}/unidades/${u.slug}#negocio`,
    name: u.nome,
    url: `${site}/unidades/${u.slug}`,
    ...(u.telefone ? { telephone: u.telefone } : {}),
    ...(u.imagem ? { image: u.imagem } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: u.logradouro,
      addressLocality: u.cidade,
      addressRegion: u.uf,
      ...(u.cep ? { postalCode: u.cep } : {}),
      addressCountry: u.pais,
    },
    ...(u.lat != null && u.lng != null ? { geo: { "@type": "GeoCoordinates", latitude: u.lat, longitude: u.lng } } : {}),
    ...(u.horarios?.length ? { openingHoursSpecification: u.horarios.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.dias,
      opens: h.abre,
      closes: h.fecha,
    })) } : {}),
    ...(u.mapsUrl ? { hasMap: u.mapsUrl } : {}),
    parentOrganization: { "@id": `${site}/#organizacao` },
  };
}

// Serialização segura: escapa "<" para nenhum dado fechar a tag <script>.
export const paraJsonLd = (dados: unknown) => JSON.stringify(dados).replace(/</g, "\\u003c");
```

Deixe `aggregateRating` e `review` de fora: nas páginas do próprio negócio são autopromocionais e não entram em resultado aprimorado de avaliação.

## Next.js (App Router)

```tsx
// app/unidades/[slug]/page.tsx — Server Component: o JSON-LD já vem no HTML da primeira resposta
import { notFound } from "next/navigation";
import { unidades } from "@/data/unidades";
import { SITE, unidadeJsonLd, paraJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return unidades.map((u) => ({ slug: u.slug }));
}

export default async function PaginaUnidade({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = unidades.find((x) => x.slug === slug);
  if (!u) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: paraJsonLd(unidadeJsonLd(u, SITE)) }} />
      {/* conteúdo: veja templates/pagina-de-unidade.md */}
    </>
  );
}
```

`params` é uma Promise a partir do Next.js 15; no 14 é objeto comum. Confira a versão em `package.json` e siga o jeito das páginas que já existem.

**Pages Router**: renderize o mesmo `<script>` no componente da página (ou em `next/head`) e gere os caminhos com `getStaticPaths` + `getStaticProps`.

## Vite + React (SPA)

```tsx
// src/pages/PaginaUnidade.tsx
import { useParams } from "react-router-dom";
import { unidades } from "@/data/unidades";
import { unidadeJsonLd, paraJsonLd } from "@/lib/seo";

export default function PaginaUnidade() {
  const { slug } = useParams();
  const u = unidades.find((x) => x.slug === slug);
  if (!u) return <NaoEncontrada />; // e faça o servidor ou a pré-renderização devolver 404 para slug desconhecido
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: paraJsonLd(unidadeJsonLd(u, import.meta.env.VITE_SITE_URL)) }} />
      {/* conteúdo */}
    </>
  );
}
```

Assim o bloco só chega ao robô depois do JavaScript. Pré-renderize as rotas de unidade no build para ele estar no HTML estático (escolha a abordagem de pré-renderização que combina com o projeto; confirme que sai um HTML por rota de unidade e confira em `dist/`).

## Django com templates

```python
# unidades/views.py
import json
from django.conf import settings
from django.shortcuts import get_object_or_404, render
from django.utils.safestring import mark_safe
from .models import Unidade

def detalhe_unidade(request, slug):
    u = get_object_or_404(Unidade, slug=slug)
    dados = u.para_jsonld(site=settings.SITE_URL)  # mesmo formato da montagem acima
    jsonld = mark_safe(json.dumps(dados, ensure_ascii=False).replace("<", "\\u003c"))
    return render(request, "unidades/detalhe.html", {"unidade": u, "jsonld": jsonld})
```

```django
{# templates/unidades/detalhe.html #}
{% extends "base.html" %}
{% block extra_head %}
<script type="application/ld+json">{{ jsonld }}</script>
{% endblock %}
```

Use um `SITE_URL` nas settings para o host canônico em vez de confiar no host da requisição. O filtro `json_script` do Django gera `type="application/json"`, que não é JSON-LD; use o padrão acima.

## Organization (uma vez, na home)

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.exemplo.com.br/#organizacao",
  "name": "<Marca>",
  "url": "https://www.exemplo.com.br",
  "logo": "https://www.exemplo.com.br/logo.png",
  "sameAs": ["<URLs dos perfis oficiais em redes sociais>"]
}
```
