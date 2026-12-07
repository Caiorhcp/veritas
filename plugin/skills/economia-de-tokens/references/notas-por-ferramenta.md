# Notas por ferramenta (conferidas na documentação oficial)

Cada linha diz onde foi conferida e quando. Ferramenta muda rápido: se a versão instalada se comportar diferente, vale a ferramenta e a documentação atual, não este arquivo. **Conferido** = lido na documentação oficial na data indicada. **Não verificado** = não achado na documentação oficial; não apresente como fato.

Última conferência: 2026-11-30.

## Claude Code

Fontes: [Manage costs](https://code.claude.com/docs/en/costs), [Prompt caching](https://code.claude.com/docs/en/prompt-caching), [Commands](https://code.claude.com/docs/en/commands), [Memory](https://code.claude.com/docs/en/memory), [Permissions](https://code.claude.com/docs/en/permissions), [Context window](https://code.claude.com/docs/en/context-window), [Settings reference](https://code.claude.com/docs/en/settings-reference).

| Assunto | O que a documentação diz | Status |
|---|---|---|
| Números de uso | `/usage` mostra os tokens da sessão por modelo (entrada, saída, leitura e escrita de cache) e um custo estimado; `/cost` e `/stats` são apelidos. Em planos de assinatura também mostra uso do plano, divisão por skills, subagentes, plugins e servidores MCP, e recomendações. Zera com `/clear`. | Conferido |
| Estatística de cache | Versões recentes acrescentam a linha `Prompt cache (main)` no `/usage`: parcela da entrada vinda do cache, falhas e causa provável, cache quente ou frio. Só a conversa principal. | Conferido (depende da versão) |
| O que ocupa o contexto | `/context` mostra o uso do contexto em grade, com sugestões sobre ferramentas pesadas e arquivos de memória. | Conferido |
| Começar do zero | `/clear` abre conversa nova com contexto vazio e mantém a memória do projeto; `/resume` volta a uma anterior; `/rename` dá nome antes. | Conferido |
| Compactação | `/compact <instruções>` resume e aceita instruções de foco; uma seção "Compact instructions" no `CLAUDE.md` personaliza. Compactar é, em si, um pedido grande. Depois da compactação o Claude Code relê até cinco arquivos usados recentemente. | Conferido |
| Pergunta lateral | `/btw <pergunta>` pergunta sobre a sessão sem entrar na conversa. | Conferido |
| Voltar atrás | `/rewind` restaura conversa e/ou código para um ponto de controle. | Conferido |
| Memória do projeto | `CLAUDE.md` carrega em toda sessão; a documentação sugere menos de 200 linhas por arquivo. `@caminho` importa outros arquivos junto. `.claude/rules/` guarda arquivos por tema, opcionalmente restritos a caminhos. Skills carregam sob demanda, então instrução de fluxo específico vai para skill. | Conferido |
| Deixar arquivos de fora | Não existe `.claudeignore` na documentação. Para bloquear leitura, use regras `Read(...)` em `permissions.deny` num arquivo de settings (do projeto: `.claude/settings.json`; padrões no estilo gitignore; `Read(node_modules/**)` como negação vale para essa pasta em qualquer profundidade). Grep e Glob respeitam essas regras na base do melhor esforço. `respectGitignore` só afeta o seletor de arquivos do `@`. Exemplo abaixo. | Conferido (`.claudeignore`: não é recurso documentado) |
| Cache de prompt | Pedidos são cacheados por correspondência exata do começo (prefixo); o conteúdo estável (prompt de sistema, ferramentas, memória do projeto) vem primeiro. | Conferido |
| O que quebra o cache | Trocar de modelo, mudar o nível de esforço, ligar o modo rápido, conectar ou remover servidor MCP (com a busca de ferramentas desligada), ligar ou desligar plugin, negar uma ferramenta inteira, compactar, acumular muitas imagens, atualizar o Claude Code. | Conferido |
| O que não quebra | Editar um arquivo de código já lido; editar o `CLAUDE.md` no meio da sessão (só recarrega com `/clear`, `/compact` ou reinício); `/rewind`; `/recap`. | Conferido |
| Validade do cache | TTL de cinco minutos ou de uma hora, conforme plano e tipo de pedido; a primeira mensagem depois de uma pausa maior reprocessa o contexto inteiro. | Conferido |
| Subagentes | Delegar testes, leitura de documentação ou processamento de log mantém a saída longa no contexto do subagente; só o resumo volta. Subagente pode usar modelo menor (`model: haiku` na configuração dele). | Conferido |
| Hooks que filtram saída | Um hook `PreToolUse` pode reescrever um comando Bash (por exemplo acrescentar filtro aos testes) antes de rodar; a página de custos tem um exemplo completo. | Conferido |
| Peso do MCP | Definições de ferramenta MCP são carregadas sob demanda por padrão (busca de ferramentas); CLIs como `gh` não acrescentam lista de ferramentas; `/mcp` desliga servidores sem uso. | Conferido |
| Raciocínio/esforço | `/effort` ajusta o esforço de raciocínio; `MAX_THINKING_TOKENS` só vale para modelos com orçamento fixo de raciocínio. | Conferido |
| Análise de longo prazo | `/insights` gera um relatório sobre sessões recentes (e consome uso para isso). | Conferido |

Exemplo de regras de negação (formato tirado das páginas de settings e permissões; ajuste os caminhos):

```json
{
  "permissions": {
    "deny": [
      "Read(./frontend/package-lock.json)",
      "Read(node_modules/**)",
      "Read(./dist/**)",
      "Read(./.env)",
      "Read(./.env.*)"
    ]
  }
}
```

Para o hook `PreToolUse` que filtra saída de teste, copie o exemplo atual da [página de custos](https://code.claude.com/docs/en/costs) (seção "Offload processing to hooks and skills"), não de memória: ela mostra a entrada nas settings e o script.

## Cursor

Fonte: [Ignore file](https://cursor.com/docs/reference/ignore-file).

| Assunto | O que a documentação diz | Status |
|---|---|---|
| `.cursorignore` | Arquivo na raiz, sintaxe do gitignore; bloqueia os arquivos para o Agent, o Tab e as menções com `@`. O terminal e as ferramentas MCP usadas pelo Agent não são bloqueados. | Conferido |
| Ignorados por padrão | O que está no `.gitignore` e uma lista embutida (lockfiles, `node_modules/`, `.next/`, imagens, compactados etc.). | Conferido |
| Telas de uso, compactação, subagentes | Não conferido para este pacote. | Não verificado |

## Gemini CLI

Fonte: [Ignoring files](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-ignore.md).

| Assunto | O que a documentação diz | Status |
|---|---|---|
| `.geminiignore` | Arquivo na raiz, padrões parecidos com gitignore; as ferramentas que o suportam (como o `@`) deixam de fora os caminhos que casam. Reinicie a sessão depois de mudar. | Conferido |
| Telas de uso, compactação, subagentes | Não conferido para este pacote. | Não verificado |

## Codex CLI e outras

Não conferido para este pacote. Antes de confiar num arquivo de ignorar, comando de uso ou compactação, abra a documentação oficial atual e confirme. Um arquivo que a ferramenta não lê (como criar `.claudeignore` para o Claude Code) dá falsa sensação de proteção; use o mecanismo que a documentação indica.
