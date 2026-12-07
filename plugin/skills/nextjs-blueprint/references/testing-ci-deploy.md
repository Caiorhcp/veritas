# Testes, CI e deploy

## O que testar, e onde

| Camada | Ferramenta | O que o teste prova |
| ------ | ---------- | ------------------- |
| `schema.ts` | Vitest | entradas de borda são aceitas ou recusadas com a mensagem certa |
| `service.ts` | Vitest + PGlite | cada regra de negócio, e que o usuário B não mexe nas linhas do usuário A |
| componentes com lógica | Vitest + Testing Library (adicione quando precisar) | estados que uma pessoa consegue ver |
| jornadas críticas | Playwright contra `next start` | cadastro → ação principal → resultado, e o redirect de quem não está logado |

Não teste páginas e actions que só ligam peças; o e2e já cobre.

## Testes de service no PGlite

`src/test/db.ts` cria um Postgres em memória por arquivo de teste e aplica as migrations
reais de `drizzle/`, então os testes exercitam o mesmo SQL da produção. O arquivo de teste
troca o `db` do app por ele com `vi.mock("@/lib/db", async () => ({ db: await createTestDb() }))`
e só então importa o service; nada mais é mockado. `server-only` tem alias para um módulo
vazio no `vitest.config.mts`.

Padrão para todo recurso com dono:

```ts
it("não deixa outro usuário apagar um projeto", async () => {
  const p = await createProject(alice, { name: "A" });
  await deleteProject(bob, p.id).catch(() => {}); // erro de não encontrado também serve
  expect(await listProjects(alice)).toHaveLength(1);
});
```

## Playwright

- Roda contra um build de produção (`webServer: npm run start`), então faça o build antes.
- Cada teste cadastra um usuário único (`user-${Date.now()}@example.test`); sem estado
  compartilhado, sem ordem de limpeza.
- Selecione por papel e rótulo (`getByRole`, `getByLabel`), o que também checa acessibilidade.
- Mantenha a suíte nas jornadas que custariam dinheiro ou confiança se quebrassem.

## CI (`.github/workflows/ci.yml`)

Um job, nesta ordem: `npm ci` → lint → typecheck → testes de unidade → migrate num serviço
Postgres → build → instalar o Chromium → e2e → subir o relatório se falhar. A ordem
importa: as checagens baratas falham primeiro. Exija este job com branch protection.

## Deploy

**Migrations primeiro.** Uma release aplica as migrations pendentes e só depois troca o
tráfego. Escreva migrations que a versão anterior aguente (adicione a coluna anulável,
faça o backfill, torne obrigatória numa release seguinte; nunca renomeie no lugar).

**Vercel**

1. Importe o repositório; configure `DATABASE_URL`, `BETTER_AUTH_SECRET`,
   `BETTER_AUTH_URL` para Production e Preview (preview ganha o próprio banco ou branch).
2. Rode `npm run db:migrate` como etapa antes do deploy (job de CI na `main`, ou o comando
   de build `npm run db:migrate && npm run build` se você aceita migrar a partir do build).
3. Use uma string de conexão com pooler para serverless (a URL de pooler do provedor).

**Docker / qualquer host**

1. `docker build -t app .` (saída standalone, usuário não-root).
2. `docker build --target migrator -t app-migrate .` e rode com `DATABASE_URL` antes de
   subir o container novo.
3. Rode com `--env-file`; ponha um proxy reverso com TLS na frente; health check em
   `/api/health`.

Pronto quando: `/api/health` responde 200 na URL publicada, e o README registra qual
caminho foi usado.

## Runbook (copie para o README)

- **Deploy**: merge na `main` → CI verde → migrate → release.
- **Saúde**: `GET /api/health` (checa o banco).
- **Logs**: JSON do pino no stdout; busque pelo `digest` da página de erro.
- **Rollback**: publique de novo o build anterior. Migrations só andam para frente; uma
  ruim é corrigida com uma migration nova.
- **Trocar um segredo**: defina o valor novo no host e publique de novo. Trocar
  `BETTER_AUTH_SECRET` desloga todo mundo.
- **Primeiro incidente**: cheque a saúde, os deploys recentes, depois os logs em volta do
  primeiro erro.
