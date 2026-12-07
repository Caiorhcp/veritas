# Segurança e SEO

## Checklist de segurança

Marque cada linha ou escreva por que ela não se aplica.

- [ ] Toda Server Action começa com `requireUser()` (ou um comentário explícito de pública).
      Uma action é um endpoint POST público; esconder o botão não protege nada.
- [ ] Toda query do repository que toca dado de usuário filtra por `ownerId`/`tenantId`, e
      um teste de service prova que outro usuário não recebe nada.
- [ ] Toda entrada passa por um schema Zod antes do service usá-la (actions, route
      handlers, search params, corpos de webhook).
- [ ] `import "server-only"` no topo de `lib/db.ts`, `lib/auth.ts`, `lib/session.ts`, e de
      todo `repository.ts` e `service.ts`.
- [ ] `src/proxy.ts` só faz redirects otimistas (cookie presente ou não). A checagem real
      fica na página, action ou handler. Nunca confie só no proxy.
- [ ] Segredos só em `src/env.ts` (servidor). Nada secreto começa com `NEXT_PUBLIC_`.
- [ ] Headers de segurança do `next.config.ts` presentes numa resposta publicada
      (`curl -I`): HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
      `Permissions-Policy`; `X-Powered-By` ausente.
- [ ] Content-Security-Policy decidida: nenhuma ainda (por escrito), uma política estática
      no `next.config.ts`, ou uma política com nonce no `proxy.ts`. Nonce deixa toda página
      dinâmica, então custa a casca estática; escolha quando renderizar HTML de terceiros
      ou de usuários.
- [ ] Webhooks verificam a assinatura do provedor no corpo cru antes do parse.
- [ ] Rate limit em login, cadastro e todo endpoint que manda e-mail ou custa dinheiro
      (o Better Auth tem limitador embutido; ligue com armazenamento compartilhado em produção).
- [ ] Erros mostrados ao usuário nunca incluem stack trace, SQL ou ids de outros usuários;
      o `error.tsx` mostra só o digest.
- [ ] Logs nunca contêm senhas, tokens, número completo de cartão ou documento. Registre o
      id do usuário, não o e-mail.
- [ ] Upload de arquivos: tamanho e MIME checados no servidor, guardados fora do app com
      URLs privadas ([decisões](decisions.md#upload-de-arquivos)).
- [ ] `npm audit --omit=dev` revisado; Dependabot ou Renovate ligado.

## SEO

1. **Metadata raiz** em `app/layout.tsx`: `metadataBase` a partir de `BETTER_AUTH_URL` (ou
   de um `SITE_URL` dedicado), `title: { default, template: "%s | Marca" }`,
   `description`, padrões de `openGraph`.
2. **Por página**: `export const metadata` para páginas estáticas, `generateMetadata` para
   as dinâmicas (ela pode ler `params`). Defina `alternates.canonical` em toda página pública.
3. **Páginas privadas** (grupo `(app)`, páginas de auth): `robots: { index: false }`.
4. **`robots.ts` e `sitemap.ts`** geram `/robots.txt` e `/sitemap.xml`; o sitemap lista só
   rotas públicas e lê slugs dinâmicos de uma função de repository com cache.
5. **Imagens Open Graph**: um `opengraph-image.png` estático por segmento, ou
   `opengraph-image.tsx` com `ImageResponse` quando a imagem depende de dados.
6. **Dados estruturados**: um `<script type="application/ld+json">` renderizado pela
   página, com `JSON.stringify(data).replace(/</g, "\\u003c")` para evitar injeção de script.
7. **Performance é SEO**: `next/image` com `sizes`, `next/font`, nenhum client component no
   topo de uma página pública a não ser que ele precise de estado.

Pronto quando: o código-fonte de cada página pública mostra title, description, canonical
e tags `og:`; `/robots.txt` e `/sitemap.xml` respondem 200; páginas privadas têm `noindex`.

## i18n

Só quando a pessoa pedir mais de um idioma.

- Ponha o idioma no primeiro segmento: `app/[lang]/...`, com `generateStaticParams`
  devolvendo os idiomas suportados.
- Carregue dicionários num módulo só de servidor (`getDictionary(lang)`), um JSON simples
  por idioma. Client components recebem só as strings de que precisam, como props.
- O `proxy.ts` redireciona `/` para o melhor idioma pelo `Accept-Language` ou por um cookie.
- `alternates.languages` na metadata de toda página traduzida; `<html lang={lang}>`.
- Parta para uma biblioteca (next-intl ou similar) quando precisar de plurais, regras de
  formatação ou fluxo de tradutores; confira antes o suporte dela ao Next 16.
