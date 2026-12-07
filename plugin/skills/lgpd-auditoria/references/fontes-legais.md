# Fontes legais

Parte da `veritas:lgpd-auditoria`. Resumos de uma linha para citar o dispositivo certo;
o que vale é o texto oficial no link. Conferido em **30/11/2026**. A lei muda (a
Lei 15.352/2026 transformou a ANPD em agência reguladora e alterou trechos da
LGPD): quando um achado depender da redação exata, abra o link e cite o texto.

## Textos oficiais

| Texto | Link |
|---|---|
| LGPD, Lei 13.709/2018, texto compilado (Planalto) | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm |
| Lei 15.352/2026 (ANPD como agência; alterações) | https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/Lei/L15352.htm |
| Res. CD/ANPD nº 15/2024, comunicação de incidente | https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024 |
| Página da ANPD sobre comunicação de incidente (procedimento, prazos, perguntas) | https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis |
| Res. CD/ANPD nº 19/2024, transferência internacional | https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-19-de-23-de-agosto-de-2024-580095396 |
| Página da ANPD sobre transferência internacional (mecanismos, adequação) | https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados |
| Lei 13.787/2018, prontuário digital (art. 6º: mínimo de 20 anos) | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm |
| Perguntas e respostas da ANPD sobre RIPD | https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/relatorio-de-impacto-a-protecao-de-dados-pessoais-ripd |

## Artigos da LGPD usados nesta skill

| Artigo | Em uma linha | Fase |
|---|---|---|
| 5º, I e II | dado pessoal; dado pessoal sensível (saúde, biometria, genético, origem, religião, política, sindicato, vida sexual) | inventário |
| 5º, VI, VII e VIII | controlador decide; operador trata em nome dele; encarregado é o canal com titulares e ANPD | papéis |
| 6º | princípios, entre eles finalidade, necessidade (mínimo de dados), transparência, segurança, prevenção, responsabilização | achados |
| 7º | dez bases legais para dado pessoal (consentimento, obrigação legal, políticas públicas, pesquisa, contrato, exercício de direitos, proteção da vida, tutela da saúde, legítimo interesse, proteção do crédito) | mapa |
| 8º, §§ 2º, 4º e 5º | o controlador prova o consentimento; autorização genérica é nula; revogação a qualquer momento, gratuita e facilitada | consentimento |
| 11 | bases legais para dado sensível (lista mais estreita); § 4º veda compartilhar dado de saúde para vantagem econômica, salvo exceções | mapa, terceiros |
| 12 | dado anonimizado não é dado pessoal, salvo se a anonimização puder ser revertida com esforço razoável | retenção |
| 14 | criança e adolescente: melhor interesse; dado de criança exige consentimento específico de um dos pais ou responsável | inventário |
| 15 e 16 | quando o tratamento termina; eliminação, com exceções (obrigação legal, pesquisa, transferência a terceiro nos termos da lei, uso exclusivo do controlador anonimizado) | retenção |
| 18, I a IX | direitos: confirmação, acesso, correção, anonimização/bloqueio/eliminação do desnecessário, portabilidade, eliminação do tratado com consentimento, informação sobre compartilhamento, informação sobre não consentir, revogação | direitos |
| 18, § 6º | o controlador avisa quem recebeu o dado sobre correção, eliminação, anonimização ou bloqueio, para que repitam | direitos |
| 19 | acesso em formato simplificado, imediatamente, ou declaração completa em até **15 dias**; § 3º cópia eletrônica integral quando a base é consentimento ou contrato | direitos |
| 20 | revisão de decisão tomada só por tratamento automatizado | direitos |
| 33 | transferência internacional só nos casos listados (adequação, garantias como cláusulas-padrão, consentimento específico, execução de contrato, entre outros) | terceiros |
| 37 | controlador e operador mantêm registro das operações de tratamento | mapa |
| 38 | a ANPD pode exigir RIPD; conteúdo mínimo: tipos de dados, metodologia de coleta e de segurança, análise do controlador sobre salvaguardas | RIPD |
| 39 | o operador segue as instruções do controlador | papéis |
| 46 | medidas de segurança técnicas e administrativas; § 2º desde a concepção | achados |
| 48 | o controlador comunica à ANPD e ao titular incidente que possa causar risco ou dano relevante; § 1º lista o conteúdo mínimo | incidente |

## Res. CD/ANPD nº 15/2024 (incidentes)

Conferido na página da ANPD acima (30/11/2026):

- Comunicação à ANPD **e** aos titulares afetados em **3 dias úteis** (arts. 6º e
  9º), salvo prazo próprio em legislação específica. Comunica-se o incidente
  confirmado, com dado pessoal, que possa causar risco ou dano relevante.
- Com informação incompleta, cabe comunicação **preliminar**, complementada em
  até **20 dias úteis** da comunicação, de forma fundamentada.
- Quem protocola é o encarregado ou representante legal, pelo **SEI!ANPD**
  (tipo de processo "ANPD – Comunicados de Incidentes…"); o complemento vai por
  peticionamento intercorrente no mesmo processo.
- Comunicado ao titular (art. 9º): linguagem simples, direta e individual quando
  possível, com no mínimo: natureza e categoria dos dados afetados; medidas
  técnicas e de segurança usadas; riscos e possíveis impactos; motivo da demora,
  se houver; medidas tomadas ou previstas; data em que se soube do incidente;
  contato para informações e, quando couber, o do encarregado.
- O controlador mantém **registro de todo incidente**, comunicado ou não, por no
  mínimo **5 anos** (art. 10), com pelo menos: data do conhecimento, descrição
  geral, natureza e categoria dos dados, número de titulares afetados.
- O operador que sofre incidente avisa o controlador sem demora injustificada e
  entrega o que for preciso para a comunicação.

Confirmar com o jurídico: se o regime de agente de tratamento de pequeno porte
muda algum prazo para o seu caso.

## Res. CD/ANPD nº 19/2024 (transferência internacional)

Conferido na página da ANPD acima (30/11/2026):

- Mecanismos regulados: decisão de adequação, cláusulas-padrão contratuais
  (Anexo II, adotadas **na íntegra e sem alteração**), cláusulas-padrão
  equivalentes reconhecidas pela ANPD, cláusulas específicas (aprovação prévia da
  ANPD), normas corporativas globais (aprovação da ANPD).
- Prazo de 12 meses da publicação (23/08/2024) para incorporar as cláusulas-padrão
  aos contratos existentes (art. 2º, parágrafo único).
- Adequação: a **União Europeia** foi reconhecida como adequada pela Res. nº
  32/2026 (https://www.in.gov.br/web/dou/-/resolucao-n-32-de-26-de-janeiro-de-2026-683334547).
  Na data da conferência não havia outra decisão de adequação, nem cláusulas
  equivalentes, específicas ou normas corporativas globais aprovadas. Confira a
  página antes de contar com isso: a lista cresce.

## Diferenças para o GDPR

Só estas entram como fato; o resto é pergunta para o jurídico.

| Tema | LGPD | GDPR |
|---|---|---|
| Bases legais | 10 no art. 7º (inclui proteção do crédito, tutela da saúde, pesquisa) | 6 no Art. 6 |
| Comunicação de incidente à autoridade | 3 dias úteis (Res. 15/2024) | 72 horas (Art. 33) |
| Resposta a pedido de acesso | simplificado na hora ou completo em 15 dias (art. 19) | em um mês, prorrogável por mais dois (Art. 12(3)) |
| Relatório de impacto | a ANPD pode exigir RIPD (art. 38); recomendado para alto risco | DPIA obrigatória quando há provável alto risco (Art. 35) |
| Cláusulas de transferência | cláusulas-padrão da ANPD (Res. 19/2024, Anexo II), sem alteração | cláusulas-padrão da Comissão Europeia |

Texto do GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
