---
name: economia-de-tokens
description: Corta os tokens que um agente de código gasta e mantém o contexto afiado em projetos reais - arquivo de briefing do projeto, leitura com busca antes, saída de comandos e testes enxuta, nada de reler arquivo depois de editar, chamadas em lote, resumo de logs, subagentes, troca de sessão com nota de passagem, hábitos que aproveitam o cache e medição antes/depois. Use quando a sessão estiver lenta, cara ou esquecida, quando o limite de uso acabar, quando pedirem para economizar tokens, contexto, custo ou uso, ao começar num repositório grande, ou quando pedirem para revisar uma transcrição de sessão atrás de desperdício.
license: MIT
metadata:
  escopo: especialista
  author: Caio Gonçalves
  language: pt-BR
  summary: Hábitos e um procedimento de auditoria que reduzem o gasto de tokens do agente e mantêm o contexto focado, com briefing do projeto, nota de passagem, notas por ferramenta conferidas na documentação oficial e método de medição antes/depois.
  tags:
  - tokens
  - contexto
  - custo
  - claude-code
  - cursor
  - gemini-cli
  - produtividade
  - agentes
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# Economia de tokens

Tudo o que uma ferramenta devolve fica na conversa e viaja junto com cada pedido seguinte; o custo de uma chamada descuidada é pago de novo a cada turno depois dela. Trate o contexto como **orçamento**: cada leitura, comando e colagem é uma compra, e você só compra o que a próxima decisão precisa. Contexto enxuto também é contexto mais afiado: o que importa não fica enterrado sob log que ninguém pediu.

Esta skill trata do *que entra no contexto*. Ela não decide o tamanho de uma mudança no código; se você usa o Veritas gratuito, o Ponytail cuida do tamanho da mudança e a skill `mapa-do-codigo` diz quando montar um grafo do código em vez de buscar.

Dois modos:

- **Modo de trabalho** (padrão): aplique os hábitos abaixo durante qualquer tarefa.
- **Modo auditoria**: quando pedirem para revisar uma sessão, uma transcrição ou números de uso, rode o procedimento de auditoria e entregue o relatório de desperdício.

## Modo de trabalho

### 1. Oriente-se pelo briefing, não pela árvore

No começo da sessão, leia o briefing do projeto se existir (`BRIEFING.md`, ou a seção que o projeto usa no `CLAUDE.md`/`AGENTS.md`). Ele diz a stack, onde fica cada coisa, os comandos e as armadilhas, e evita redescobrir tudo abrindo arquivos. Se não houver briefing e o projeto ainda vai ter várias sessões, ofereça escrever um com `templates/BRIEFING.md`; as regras para mantê-lo curto e atual estão em `references/briefing.md`.

Quando o seu trabalho mudar algo que o briefing afirma (um comando, uma pasta, uma convenção), atualize aquela linha na mesma tarefa.

### 2. Leia como quem paga

- **Busque antes de abrir.** Ache o símbolo ou o texto; abra só o arquivo que a busca apontou.
- **Leia um trecho, não o arquivo**, quando já sabe onde está o que importa (a busca dá o número da linha). Abra o arquivo inteiro só quando precisar da forma inteira dele.
- **Pule o que é gerado**: lockfiles, `dist/`, `build/`, `.next/`, cobertura, bundles minificados, código vendorizado, snapshots, migrations que você não vai mexer. Exclua das buscas de forma explícita.
- **Use o mecanismo de ignorar da ferramenta**, onde existir, para arquivo gerado ou secreto nunca entrar no contexto. Cada ferramenta tem o seu; veja `references/notas-por-ferramenta.md` antes de supor que um `.claudeignore` funciona.
- **Peça a forma antes do conteúdo**: listagem da pasta, número de linhas do arquivo, `git diff --stat`, nomes das tabelas. Depois decida o que abrir.

### 3. Rode como quem paga

- **Mire a execução**: o arquivo ou o nome de teste que você mudou, não a suíte inteira; o pacote que você tocou no monorepo; flags do tipo `--changed`/`--last-failed` quando o runner tiver.
- **Enxugue a saída**: reporter quieto ou de pontos, só falhas, traceback curto, e um `tail` em tudo que pode rolar a tela. Flags por ferramenta em `references/saida-de-comandos.md`; confirme com `--help` na versão instalada.
- **Rode a suíte completa uma vez** no fim, enxugada para o resumo e as falhas.
- **Nunca raciocine em cima de um log inteiro.** Filtre antes (erros, últimas N linhas, primeira falha) ou passe para um subagente que devolva um resumo (passo 6).

### 4. Edite sem reler

Se a edição deu certo, o retorno da ferramenta é o seu recibo: não reabra o arquivo para conferir. Releia só um trecho pequeno quando um passo seguinte depender de linhas vizinhas exatas que você ainda não viu, ou quando algo de fora (formatador, gerador de código, a pessoa) possa ter mudado o arquivo. Para conferir comportamento, rode o teste mirado em vez de ler o código de novo.

### 5. Junte chamadas independentes

Quando várias leituras, buscas ou comandos não dependem umas das outras, faça todas no mesmo turno em vez de uma por turno. Menos turnos é menos vezes reenviando a conversa inteira. O que depende do passo anterior continua em sequência.

### 6. Mande o barulho para outro contexto

Trabalho que gera muita saída para uma resposta pequena vai para um subagente, onde a ferramenta tiver: rodar a suíte inteira, varrer um log grande, explorar uma área desconhecida do código, ler documentação longa. Dê a pergunta exata e o formato da resposta ("devolva o nome dos testes que falharam e a primeira mensagem de asserção de cada um, no máximo 20 linhas"). A saída intermediária fica no contexto dele; só o resumo entra no seu. Subagente também gasta uso: não delegue o que uma busca resolve.

### 7. Escolha esforço e modelo por tarefa, e não troque no meio

Modelo mais leve ou esforço de raciocínio menor para trabalho mecânico (renomear, formatar, boilerplate, consultas simples); o mais forte para desenho, depuração e qualquer coisa ambígua. Decida no começo da tarefa: em ferramentas com cache de prompt, trocar modelo ou esforço no meio da sessão pode obrigar o próximo pedido a reprocessar a conversa inteira (conferido no Claude Code; veja `references/notas-por-ferramenta.md`). Para levar o resto do trabalho a um modelo mais barato, termine o passo, escreva a nota de passagem e siga numa sessão nova com esse modelo.

### 8. Mantenha estável o começo da sessão

O cache de prompt reaproveita o começo inalterado de cada pedido. O que reescreve esse começo (trocar modelo, conectar ou remover servidor de ferramentas, ligar ou desligar plugin, compactar) faz o pedido seguinte pagar preço cheio. Faça isso entre tarefas, não no meio. Detalhes e a lista conferida em `references/notas-por-ferramenta.md`.

### 9. Encerre a sessão de propósito

Uma sessão que passou por várias tarefas sem relação carrega contexto velho em cada turno. Na troca de tarefa, decida: continuar, compactar ou começar do zero com nota de passagem. Tabela de decisão e modelo em `references/ciclo-da-sessao.md` e `templates/PASSAGEM.md`.

## Modo auditoria

Use quando a pessoa perguntar "para onde foram meus tokens", mandar uma transcrição ou quiser revisar o uso.

1. **Junte a evidência**: a transcrição (ou a descrição da sessão) e os números de uso que a ferramenta mostra (veja `references/medicao.md`). Sem números, estime pela transcrição com o método de `references/padroes-de-desperdicio.md` e marque cada número como estimativa.
2. **Procure desperdício** com todos os padrões de `references/padroes-de-desperdicio.md`. Para cada ocorrência, cite o turno (ou descreva), nomeie o padrão e estime o custo.
3. **Confira suposições sobre ferramentas**: toda afirmação na transcrição sobre um recurso de ferramenta (arquivo de ignorar, comando, configuração), venha da pessoa ou do agente, é conferida em `references/notas-por-ferramenta.md`. Corrija as falsas no relatório e dê a alternativa documentada.
4. **Ordene** os achados: primeiro pelo tamanho da saída que entrou no contexto (maior primeiro), depois os padrões de turno (turnos a mais, quebra de cache, sessão à deriva), com estimativa qualitativa.
5. **Recomende** uma mudança concreta por achado: hábito, flag, linha no briefing, regra de ignorar ou negar, hook, subagente. Prefira o que vale para toda sessão futura a conselho de uma vez só.
6. **Rascunhe o que a transcrição mostra que faltou**: nota de passagem quando o trabalho continua em outra sessão; briefing quando os mesmos fatos foram redescobertos. Preencha o que a transcrição mostra, marque o resto com `<desconhecido — preencher>` e marque comandos como "não verificado" até alguém rodar uma vez.
7. **Defina a medição**: como a pessoa vai comparar antes e depois (`references/medicao.md`).

Pronto quando todo padrão do catálogo tiver status (ocorreu, não ocorreu, ou não dá para saber com esta evidência) e toda ocorrência tiver recomendação e estimativa.

O formato do relatório é `templates/relatorio-desperdicio.md`: Resumo, Achados (maior primeiro), Padrões sem ocorrência ou sem como checar, Suposições corrigidas, Mudanças para fazer uma vez, Plano de medição.

## Limites

- Economizar token nunca justifica pular verificação. Enxugue a saída da checagem; não pule a checagem.
- Nunca filtre um erro que você não leu. Se o `tail` ou o `grep` pode esconder a causa real, amplie antes de concluir.
- Nunca coloque segredo no briefing nem na nota de passagem; diga onde ele está.
- Afirme um recurso de ferramenta como fato só se `references/notas-por-ferramenta.md` marcar como conferido, ou depois de você mesmo conferir na documentação oficial. Senão, diga que não foi verificado.

## Arquivos de referência

Abra cada um só quando o passo pedir.

- `references/briefing.md`: o que vai no briefing, tamanho, como manter (passo 1).
- `references/saida-de-comandos.md`: flags de execução mirada, quieta e só-falhas por runner de teste, linter, build e git (passo 3).
- `references/notas-por-ferramenta.md`: recursos por ferramenta (arquivos de ignorar, comandos de contexto e uso, cache, subagentes, compactação), cada um com fonte oficial e status de verificação (passos 2, 6, 7 e 8).
- `references/ciclo-da-sessao.md`: continuar, compactar ou sessão nova; notas de passagem (passo 9).
- `references/padroes-de-desperdicio.md`: o catálogo do modo auditoria.
- `references/medicao.md`: como comparar o uso antes e depois de uma mudança.
- `templates/BRIEFING.md`, `templates/PASSAGEM.md`, `templates/relatorio-desperdicio.md`.

Faz parte do Veritas (grátis, MIT): https://github.com/Caiorhcp/veritas.
