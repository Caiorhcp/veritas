---
name: conventions
description: Day-to-day conventions per stack and design rules, for code that already exists or is being written - layers, folders, libraries and prohibitions in Next.js, React + Vite, NestJS, Django and DRF, Django templates with HTMX and Alpine, React Native and Expo, Python (uv, ruff, pytest) and Bun + Hono; and design for any front end - atomic design, 60-30-10 colours and tokens, type and spacing, art direction for public pages, design review, responsiveness, motion and micro-interactions, step-by-step forms and the login screen, and liquid glass. Use when writing, reviewing or adjusting a screen, a component, an endpoint or a module. To create or migrate a whole project, use the stack's blueprint.
license: MIT
metadata:
  escopo: convencoes
  stacks: [nextjs, vite, nestjs, django, react-native, python, bun-hono]
  upstream:
    - registry: interno
  versao_verificada: "1.2"
---

# Stack and design conventions

Day-to-day rules for code that already exists or is being written. Read only the
guide for the task. References `veritas-en:<name>` point to other Veritas skills
(`existing-project`, `lgpd`, `principles`).

## Per stack

| Stack or task | Guide |
|---|---|
| Next.js with the App Router | [nextjs](nextjs/GUIDE.md) |
| React + Vite + TypeScript | [vite](vite/GUIDE.md) |
| NestJS backend | [nestjs](nestjs/GUIDE.md) |
| Django and DRF (backend) | [django](django/GUIDE.md) |
| Django templates, HTMX, Alpine | [django-templates](django-templates/GUIDE.md) |
| React Native and Expo | [react-native](react-native/GUIDE.md) |
| A Python project or package (uv, ruff, pytest) | [python](python/GUIDE.md) |
| An API in Bun + Hono + Drizzle + Zod | [bun-hono-api](bun-hono-api/GUIDE.md) |

## Design (any front end)

| Task | Guide |
|---|---|
| Create a component, decide where it lives, break up a screen | [atomic-design](atomic-design/GUIDE.md) |
| Palette, tokens, dark mode, contrast (60-30-10) | [colors](colors/GUIDE.md) |
| Font, scale, spacing, grid, touch targets | [type-and-spacing](type-and-spacing/GUIDE.md) |
| A public page: landing, hero, images, animation | [art-direction](art-direction/GUIDE.md) |
| Review the rendered screen before delivering | [design-review](design-review/GUIDE.md) |
| Layout from a 320px phone to a wide monitor | [responsiveness](responsiveness/GUIDE.md) |
| Animation, micro-interactions, loading, UX laws (Fitts, Hick, Doherty) | [motion](motion/GUIDE.md) |
| A step-by-step contact form, sending by WhatsApp or email, the login screen | [forms-and-login](forms-and-login/GUIDE.md) |
| Translucent glass (liquid glass) on bars, floating buttons and sheets | [liquid-glass](liquid-glass/GUIDE.md) |

On a new screen, combine the stack guide with `atomic-design`, `colors` and
`type-and-spacing`, and finish with `design-review`.

In a legacy system or another team's, its architecture rules: see
`veritas-en:existing-project` before applying any guide. Code with personal data also
goes through `veritas-en:lgpd`.
