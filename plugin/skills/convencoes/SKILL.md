---
name: convencoes
description: Convenções do dia a dia por stack e regras de design, para código que já existe ou está sendo escrito - camadas, pastas, bibliotecas e proibições em Next.js, React + Vite, NestJS, Django e DRF, templates Django com HTMX e Alpine, React Native e Expo, Python (uv, ruff, pytest) e Bun + Hono; e design em qualquer front-end - atomic design, cores 60-30-10 e tokens, tipografia e espaçamento, direção de arte de página pública, revisão de design, responsividade, movimento e microinterações, formulário em etapas e tela de login, e liquid glass. Use ao escrever, revisar ou ajustar uma tela, um componente, um endpoint ou um módulo. Para criar ou migrar um projeto inteiro, use o blueprint da stack.
license: MIT
metadata:
  escopo: convencoes
  stacks: [nextjs, vite, nestjs, django, react-native, python, bun-hono]
  upstream:
    - registry: interno
  versao_verificada: "1.2"
---

# Convenções por stack e de design

Regras do dia a dia para código que já existe ou está sendo escrito. Escritas em
português; aplique-as em qualquer idioma de conversa. Leia só o guia da tarefa.
Referências `veritas:<nome>` apontam para outras skills do Veritas
(`projeto-existente`, `lgpd`, `principios`).

## Por stack

| Stack ou tarefa | Guia |
|---|---|
| Next.js com App Router | [nextjs](nextjs/GUIDE.md) |
| React + Vite + TypeScript | [vite](vite/GUIDE.md) |
| Backend NestJS | [nestjs](nestjs/GUIDE.md) |
| Django e DRF (backend) | [django](django/GUIDE.md) |
| Templates Django, HTMX, Alpine | [django-templates](django-templates/GUIDE.md) |
| React Native e Expo | [react-native](react-native/GUIDE.md) |
| Projeto ou pacote Python (uv, ruff, pytest) | [python](python/GUIDE.md) |
| API em Bun + Hono + Drizzle + Zod | [bun-hono-api](bun-hono-api/GUIDE.md) |

## Design (qualquer front-end)

| Tarefa | Guia |
|---|---|
| Criar componente, decidir onde mora, quebrar tela | [atomic-design](atomic-design/GUIDE.md) |
| Paleta, tokens, modo escuro, contraste (60-30-10) | [cores](cores/GUIDE.md) |
| Fonte, escala, espaçamento, grid, alvo de toque | [tipografia-e-espacamento](tipografia-e-espacamento/GUIDE.md) |
| Página pública: landing, hero, imagem, animação | [direcao-de-arte](direcao-de-arte/GUIDE.md) |
| Revisar a tela renderizada antes de entregar | [revisao-de-design](revisao-de-design/GUIDE.md) |
| Layout do celular de 320px ao monitor largo | [responsividade](responsividade/GUIDE.md) |
| Animação, microinteração, carregamento, leis de UX (Fitts, Hick, Doherty) | [movimento](movimento/GUIDE.md) |
| Formulário de contato em etapas, envio por WhatsApp ou e-mail, tela de login | [formularios-e-login](formularios-e-login/GUIDE.md) |
| Vidro translúcido (liquid glass) em barra, botão flutuante e folha | [liquid-glass](liquid-glass/GUIDE.md) |

Numa tela nova, combine o guia da stack com `atomic-design`, `cores` e
`tipografia-e-espacamento`, e termine com `revisao-de-design`.

Em sistema legado ou de outra equipe, a arquitetura dele manda: veja `veritas:projeto-existente` antes de aplicar qualquer guia. Código com dado pessoal passa também por `veritas:lgpd`.
