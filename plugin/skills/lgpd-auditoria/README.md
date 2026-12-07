# LGPD no código

Skill para agentes de IA que faz uma auditoria de privacidade do código com base
na LGPD (Lei 13.709/2018) e nos regulamentos da ANPD, e ajuda a corrigir o que
encontrar.

**Não é parecer jurídico.** A skill lê código e aponta a norma; bases legais,
prazos de guarda e mecanismos de transferência que ela escreve são sugestões para
o seu jurídico ou encarregado (DPO) confirmar.

## O que você recebe

- **Mapa de dados**: cada dado pessoal, onde mora (`arquivo:linha`,
  `tabela.coluna`), base legal sugerida, retenção, quem acessa, terceiros e países.
- **Achados** em Crítica/Alta/Média/Baixa, cada um com local, artigo e correção.
- Padrões de correção por stack (Django, NestJS + Prisma/TypeORM, Next.js, Vite,
  React Native, Bun + Hono + Drizzle): mascaramento de log, exportação segura, jobs
  de retenção, endpoints de direitos do titular, registro de consentimento.
- Checagem de transferência internacional (art. 33, Res. CD/ANPD 19/2024) por
  fornecedor.
- Roteiro de resposta a incidente (Res. CD/ANPD 15/2024: 3 dias úteis) e modelo de
  registro.
- Roteiro de RIPD e modelo de relatório final.

## Instalação

Copie a pasta `veritas:lgpd-auditoria` para a pasta de skills do seu agente (no Claude
Code: `~/.claude/skills/` ou `.claude/skills/` no projeto). Qualquer agente que lê
arquivos `SKILL.md` consegue usar.

## Exemplos de pedido

- "Faça uma auditoria LGPD deste repositório e salve o relatório em docs/privacidade."
- "Monte o mapa de dados pessoais desta API NestJS."
- "A gente loga o corpo das requisições em produção. Ache todo vazamento e corrija."
- "Crie 'baixar meus dados' e 'excluir minha conta' atendendo o art. 18."
- "Quais SDKs nossos mandam dado pessoal para fora do Brasil?"

## O que ela não faz

- Decidir o que é lícito, aprovar base legal ou substituir o jurídico.
- Ler banco de produção, dump ou log de produção: trabalha com código e configuração.
- Comunicar incidente à ANPD ou falar com alguém em seu nome.

Fontes conferidas em 30/11/2026; lei e regras da ANPD mudam, por isso a skill traz
os links oficiais para conferir de novo.

Licença MIT © 2026 Caio Gonçalves.
