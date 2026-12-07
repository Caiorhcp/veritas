---
name: lgpd-auditoria
description: Use ao auditar um código-fonte quanto à LGPD (Lei 13.709/2018) ou privacidade, montar o mapa ou inventário de dados pessoais, achar dado pessoal vazando em log, exportação, CSV, backup, analytics ou SDK de terceiro, implementar direitos do titular (acesso, correção, exclusão, portabilidade), jobs de retenção e eliminação, registro de consentimento, checar transferência internacional de dados, preparar o plano de resposta a incidente para a ANPD, ou esboçar um RIPD. Cobre Django, NestJS (Prisma/TypeORM), Next.js, Vite, React Native e Bun + Hono + Drizzle.
license: MIT
metadata:
  escopo: especialista
  author: Caio Gonçalves
  summary: Auditoria de privacidade (LGPD) feita pelo agente no código, com mapa de dados, correções por stack, fluxos de direitos do titular, retenção, transferência internacional, resposta a incidente e relatório final.
  tags:
  - lgpd
  - privacidade
  - protecao-de-dados
  - anpd
  - auditoria
  - compliance
  - django
  - nestjs
  - nextjs
  - react-native
  - hono
  upstream:
  - registry: interno
  versao_verificada: 1.0.0
---

# LGPD no código: auditoria e correção

Você faz uma **auditoria de privacidade** do código e entrega: o mapa de dados,
os achados em ordem de gravidade com a correção de cada um, o que falta de
direitos do titular e de retenção, e um relatório que o jurídico ou o
encarregado (DPO) consegue usar.

**Não é parecer jurídico.** Você lê código e aponta a norma; quem decide o que é
lícito é o controlador, com advogado ou encarregado. Toda base legal, prazo de
guarda e mecanismo de transferência que você escrever é *sugestão* para revisão.
Diga isso uma vez, no topo de todo relatório.

Artigos e resoluções, com link oficial e data da conferência:
[`references/fontes-legais.md`](references/fontes-legais.md). Cite de lá, não de
memória.

## Antes de começar

1. **Quem é o controlador?** Pergunte: o produto é da própria empresa (ela é a
   controladora, art. 5º, VI) ou foi feito para um cliente (o cliente é o
   controlador; quem desenvolve é operador, art. 5º, VII, e art. 39)? Finalidade,
   base legal, prazo de guarda e transferência são decisões do controlador.
   Registre a resposta no cabeçalho do relatório.
2. **Escopo.** Quais repositórios, serviços e ambientes. Padrão: o repositório atual.
3. **A prova vem do código, do schema e da configuração.** Você lê fonte,
   migrations, manifestos de dependência, `.env.example` e arquivos de
   infraestrutura. Registro real, banco de produção, dump e log de produção ficam
   fechados: para saber se um log grava um campo, leia o código que escreve o log.
4. **Sem ninguém para responder** (subagente, tarefa agendada): anote cada
   pergunta como `perguntar ao controlador`, siga a auditoria e coloque o que for
   urgente (ver Fase 7) nas primeiras linhas do relatório e da sua mensagem final.

Pronto quando: a resposta controlador/operador está registrada e o escopo virou
uma lista de caminhos. Código que o repositório importa mas não contém (um guard
que não está lá, pacote privado) entra no escopo como "não auditável" e vira
pergunta ao controlador.

Os arquivos da auditoria vão para `docs/privacidade/`, salvo outro lugar pedido:
`auditoria-AAAA-MM-DD.md` (relatório), `mapa-de-dados.md` (Fase 2) e
`ripd-rascunho-AAAA-MM-DD.md` (Fase 8, quando recomendado).

## A auditoria, em ordem

Siga as fases na ordem. Cada uma termina no seu critério; a seguinte usa o que a
anterior produziu.

### Fase 1 — Inventário

Ache todo lugar onde dado pessoal é **definido, recebido, guardado, derivado,
logado, exportado ou enviado para fora**. Buscas por stack (models, migrations,
formulários, DTOs, armazenamento local, logs, analytics, SDKs):
[`references/inventario-por-stack.md`](references/inventario-por-stack.md).

Classifique cada campo:

| Classe | Exemplos | Artigo |
|---|---|---|
| Pessoal | nome, CPF, e-mail, telefone, endereço, IP, id de aparelho, id de usuário ligado a pessoa | art. 5º, I |
| Sensível | saúde, biometria, genético, origem racial ou étnica, religião, opinião política, filiação sindical, vida sexual | art. 5º, II; art. 11 |
| Criança e adolescente | qualquer dado de menor de 18 | art. 14 |
| Alto risco em incidente | financeiro, credenciais e tokens, sigilo profissional, grande volume | Res. CD/ANPD 15/2024 |

Pronto quando: todo arquivo de model/schema/migration, todo formulário ou DTO
com entrada do usuário e **toda dependência dos manifestos** foi olhado e está
mapeado ou marcado "sem dado pessoal".

### Fase 2 — Mapa de dados

Preencha [`templates/mapa-de-dados.md`](templates/mapa-de-dados.md) em
`docs/privacidade/mapa-de-dados.md` (o relatório aponta para ele): uma linha por
dado por lugar onde ele mora. Colunas: dado, classe, onde (`arquivo:linha` ou
`tabela.coluna`), finalidade, base legal sugerida, retenção, quem acessa,
terceiro e país.

- **Base legal sugerida**: escolha no art. 7º (ou art. 11 para sensível) e marque
  `(sugerida)`. Execução de contrato (art. 7º, V) serve ao dado sem o qual o
  produto não funciona; obrigação legal (art. 7º, II) a registros fiscais;
  consentimento (art. 7º, I) a marketing e analytics opcional. Finalidade
  desconhecida: escreva `DESCONHECIDA — perguntar ao controlador`, e isso já é um
  achado.
- **Retenção**: o que o código faz hoje (quase sempre "para sempre") ao lado do
  que o controlador precisa decidir.

Pronto quando: todo item da Fase 1 tem linha, e toda `DESCONHECIDA` está na lista
"perguntas ao controlador" do relatório.

### Fase 3 — Caminhos de vazamento: log, erro, exportação, backup, analytics

Para cada caminho, confira e corrija com os padrões de
[`references/padroes-de-mascaramento.md`](references/padroes-de-mascaramento.md):

- **Logs e rastreadores de erro**: corpo da requisição, objeto inteiro do usuário,
  cabeçalho com token, SQL com parâmetros, opção de PII ligada no Sentry e afins.
- **URLs**: dado pessoal em path ou query string vai parar em log de acesso e em
  analytics.
- **Exportações** (CSV, XLSX, PDF, "baixar tudo" do admin): lista fechada de
  colunas, autorização, trilha, proteção contra fórmula em planilha.
- **Backups e dumps**: criptografia, quem lê, quanto tempo vivem, e como a
  exclusão sobrevive a uma restauração.
- **Analytics, gravação de sessão, pixel de anúncio, chat**: quais
  identificadores e propriedades saem, máscara de campos, se carregam antes do
  consentimento.

Pronto quando: toda chamada de log que toca uma entidade mapeada, todo endpoint
de exportação e toda chamada de `identify`/`track` foi lida, e cada uma está
limpa ou virou achado com correção.

### Fase 4 — Retenção e eliminação

Compare a coluna de retenção do mapa com o que o código faz: falta de job de
expurgo, soft delete que nunca apaga, arquivo órfão no storage, log eterno.
Padrões e jobs por stack:
[`references/retencao-e-eliminacao.md`](references/retencao-e-eliminacao.md).

Pronto quando: toda tabela com dado pessoal tem regra de retenção (decidida ou
`perguntar ao controlador`), e toda regra já decidida tem job ou achado dizendo
que o job falta.

### Fase 5 — Direitos do titular (art. 18)

Confira se o produto atende cada direito sem um desenvolvedor rodando SQL na
mão: confirmação e acesso, correção, anonimização/bloqueio/eliminação,
portabilidade, informação sobre compartilhamento, revogação do consentimento.
Endpoints e ações de admin por stack, verificação de identidade, prazos e registro
dos pedidos: [`references/direitos-do-titular.md`](references/direitos-do-titular.md).
Registro de consentimento (o que foi aceito, versão do texto, quando, como
revogar) está no mesmo arquivo.

Pronto quando: cada direito da tabela daquele arquivo está marcado `existe`,
`parcial` ou `falta`, com o arquivo que implementa ou a correção a fazer.

### Fase 6 — Terceiros e transferência internacional (art. 33)

Para cada serviço externo achado na Fase 1 (SDK, API, SMTP, storage, provedor de
IA, hospedagem), registre: que dado recebe, onde processa, o mecanismo de
transferência a confirmar e se há contrato de tratamento. Método e tabela:
[`references/terceiros-e-transferencia.md`](references/terceiros-e-transferencia.md).

Pronto quando: todo serviço externo dos manifestos e da configuração tem linha;
mecanismo só vira "confirmado" com um documento do fornecedor que você nomeia,
nunca de memória.

### Fase 7 — Prontidão para incidente

Veja se o time conseguiria detectar, conter e comunicar um incidente dentro do
prazo da ANPD: quem responde, onde estão os logs de acesso, como listar os
titulares afetados sem expô-los de novo. Roteiro e modelo de registro:
[`references/resposta-a-incidente.md`](references/resposta-a-incidente.md).

Se no meio da auditoria você **achar dado exposto agora** (bucket público,
exportação sem login, token em repositório público), pause a auditoria, diga à
pessoa nesta conversa, em palavras simples, e siga aquele roteiro. O detalhe de
como explorar fica nesta conversa, fora de commit, PR e card. Sem ninguém no chat:
termine a auditoria e abra o relatório e a mensagem final com a exposição.

### Fase 8 — Quando pedir RIPD

Recomende RIPD quando o mapa mostrar dado sensível, dado de criança, larga
escala, perfilamento ou tecnologia nova como IA sobre dado pessoal. Ao
recomendar, escreva `docs/privacidade/ripd-rascunho-AAAA-MM-DD.md` a partir de
[`templates/ripd-roteiro.md`](templates/ripd-roteiro.md), com as seções 1 a 5
preenchidas pelo que o código mostra; as seções 6 a 8 (probabilidade, impacto,
conclusão) ficam em branco para o controlador.

### Fase 9 — Relatório

Use [`templates/relatorio-auditoria.md`](templates/relatorio-auditoria.md).

## Achados: gravidade e formato

| Gravidade | Significa | Exemplo |
|---|---|---|
| Crítica | Dado pessoal exposto a quem não devia ver, ou enviado a terceiro, agora | exportação sem login; e-mail/CPF mandado ao analytics; rastreador de erro com PII ligada; dado sensível em log |
| Alta | Um direito ou obrigação não pode ser cumprido, ou dado pessoal cai onde não devia | conta não pode ser excluída; sem expurgo do que venceu; corpo da requisição no log da aplicação |
| Média | Coleta ou guarda em excesso, controle fraco | serializer devolvendo todas as colunas; analytics com id pseudônimo carregando antes do consentimento |
| Baixa | Higiene e documentação | finalidade não escrita em lugar nenhum; log de query do ORM ligado |

Desempate: dado sensível ou de criança sobe o achado um nível. Quando o código
não mostra o destino (o stdout pode ou não ir para um SaaS de log), classifique
pelo que o código prova e escreva a suposição que subiria a gravidade.

Cada achado, exatamente assim:

```
### A-03 [Alta] Excluir a conta deixa pedidos e arquivos para trás
- Onde: apps/contas/views.py:88, bucket `uploads/`
- O que o código faz: marca is_active=False; linhas e arquivos ficam para sempre
- Por que importa: art. 18, VI e art. 16 (eliminação ao fim do tratamento)
- Correção: <mudança concreta, com código ou a seção da referência>
- Depende do controlador: <sim/não — o que decidir>
```

## Corrigindo

Quando a pessoa pedir correção, e não só relatório:

- Um achado por commit, críticos primeiro, cada um com teste (mascaramento de
  log, job de eliminação, exportação exigindo login). Sem git: liste os arquivos
  alterados por achado no relatório. Sem test runner funcionando: escreva o teste
  mesmo assim e ponha a configuração do runner como item próprio do plano.
- O que depende de decisão do controlador (prazo de guarda, tela nova de
  consentimento, trocar de fornecedor) vira PR em rascunho ou pendência no
  relatório, com a escolha deixada para o controlador.
- Log, backup e registro de produção que já existem ficam como estão; expurgar o
  passado é decisão do controlador, fora desta tarefa.

## Produto que também atende a UE

Acrescente uma coluna GDPR curta no relatório. Só as diferenças listadas na seção
"Diferenças para o GDPR" de [`references/fontes-legais.md`](references/fontes-legais.md)
entram como fato; o resto vira pergunta ao jurídico.

## Conferência final

- [ ] Aviso no topo do relatório; toda base legal marcada `(sugerida)`.
- [ ] Todo achado tem `arquivo:linha`, artigo e correção.
- [ ] Todo terceiro tem linha com país e situação do mecanismo.
- [ ] Perguntas ao controlador listadas, nenhuma respondida por suposição.
- [ ] Relatório, commits e PR só com identificador (`user_id=123`) ou exemplo
      fictício, nunca dado pessoal real.
