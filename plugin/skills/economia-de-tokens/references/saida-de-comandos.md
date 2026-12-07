# Saída de comandos: mirada, quieta, falhas primeiro

Flags mudam de uma versão para outra. Antes de usar uma flag pela primeira vez no projeto, confirme com `<ferramenta> --help` (uma chamada curta que se paga) e anote o comando que funcionou no briefing, para as próximas sessões não repetirem a checagem.

## Formatos gerais

| Precisa de | Shell POSIX | PowerShell |
|---|---|---|
| Só as últimas linhas | `cmd 2>&1 \| tail -n 40` | `cmd 2>&1 \| Select-Object -Last 40` |
| Primeira falha com contexto | `cmd 2>&1 \| grep -n -m 5 -A 8 -E "FAIL\|Error\|error:"` | `cmd 2>&1 \| Select-String -Pattern "FAIL\|Error" -Context 0,8 \| Select-Object -First 5` |
| Contar antes de ler | `cmd \| wc -l` | `(cmd \| Measure-Object -Line).Lines` |
| Salvar e ler um pedaço | `cmd > /tmp/saida.log 2>&1; tail -n 60 /tmp/saida.log` | `cmd *> $env:TEMP\saida.log; Get-Content $env:TEMP\saida.log -Tail 60` |

Salvar em arquivo permite olhar outro pedaço depois sem rodar de novo. Se o corte pode esconder a causa, amplie antes de concluir.

## Runners de teste

| Runner | Execução mirada | Mais quieto / falhas primeiro |
|---|---|---|
| pytest | `pytest tests/test_pedidos.py::test_estorno` · `-k "estorno and not lento"` · `--lf` (só os que falharam por último) | `-q -x --tb=short` (`--tb=line` para uma linha por falha), `--disable-warnings` |
| Django | `python manage.py test pedidos.tests.test_estorno.EstornoTests.test_parcial` | `--verbosity 0 --failfast` |
| Jest | `npx jest src/pedidos/estorno.test.ts -t "estorno parcial"` · `--onlyChanged` · `--onlyFailures` | `--silent` (esconde console), `--bail` |
| Vitest | `npx vitest run src/pedidos/estorno.test.ts -t "estorno parcial"` · `--changed` | `--reporter=dot`, `--silent`, `--bail=1` |
| Bun | `bun test src/pedidos/estorno.test.ts -t "estorno parcial"` | `--bail` |
| Playwright | `npx playwright test tests/checkout.spec.ts -g "paga com cartão"` · `--last-failed` | `--reporter=line`, `-x` (para na primeira falha) |
| Go | `go test ./pedidos -run TestEstorno` | quieto por padrão; evite `-v` fora de depuração |
| Cargo | `cargo test estorno` | `-q` |

Rode a suíte completa uma vez antes de entregar, enxugada para resumo e falhas (por exemplo `pytest -q 2>&1 | tail -n 30`).

## Checagem de tipos, linters, build

| Ferramenta | Comando |
|---|---|
| TypeScript | `npx tsc --noEmit --pretty false 2>&1 \| head -n 40` (texto simples, uma linha por erro) |
| ESLint | `npx eslint src/pedidos --quiet` (só erros, sem avisos) |
| Ruff | `ruff check src/pedidos --output-format concise` |
| mypy | `mypy src/pedidos 2>&1 \| tail -n 30` |
| Build do Next.js | `npm run build 2>&1 \| tail -n 40` (tabela de rotas e erros ficam no fim) |
| Build do Vite | `npx vite build --logLevel warn` |
| Django | `python manage.py check` (curto por padrão) |

## Gerenciadores de pacote

| Ferramenta | Instalação mais quieta |
|---|---|
| npm | `npm ci --no-audit --no-fund --loglevel=error` |
| pnpm | `pnpm install --reporter=silent` (erros continuam aparecendo) |
| pip | `pip install -q -r requirements.txt` |

## Git

| Precisa de | Comando |
|---|---|
| O que mudou | `git status --short` |
| Tamanho da mudança antes de ler | `git diff --stat` |
| Diff de um arquivo | `git diff -- caminho/do/arquivo` |
| Histórico recente | `git log --oneline -n 15` |
| Alcance de um commit | `git show --stat <sha>` |
| Sem paginador no agente | `git --no-pager ...` ou `GIT_PAGER=cat` |

## Deixando automático

- Coloque no briefing, em "Comandos", os comandos mirados e quietos que funcionam no projeto.
- Onde a ferramenta tiver hook que reescreve comando antes de rodar (`PreToolUse` no Claude Code, veja `notas-por-ferramenta.md`), um hook pode acrescentar o filtro aos testes em toda sessão. Deixe o filtro folgado o bastante para mostrar a primeira falha inteira.
