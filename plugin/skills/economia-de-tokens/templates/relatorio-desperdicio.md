# Relatório de desperdício de tokens — <projeto / sessão> — <AAAA-MM-DD>

Evidência: <transcrição | tela de uso | descrição da pessoa>
Os números são: <medidos (fonte) | estimados (~4 caracteres por token, aproximado)>

## Resumo
<3 linhas: maiores fontes de desperdício e as duas mudanças que mais economizam>

## Achados (maior primeiro)
| # | Padrão (D#) | Onde (turno / passo) | Tokens est. | Correção | Vale para |
|---|---|---|---|---|---|
| 1 | D7 Saída de comando sem corte | turnos 14, 22, 31 | ~18 mil cada | `python manage.py test pedidos --verbosity 0 --failfast` | toda sessão |

## Padrões conferidos
Não ocorreu: D1, D3, ...
Não dá para saber com esta evidência: <D# — o que mostraria>

## Suposições corrigidas
- <afirmação na transcrição> — <o que a documentação diz> — <alternativa documentada>

## Mudanças para fazer uma vez (duráveis)
- [ ] Briefing: acrescentar <comando/armadilha>
- [ ] Regras de ignorar/negar: <caminhos>
- [ ] Remover configuração que não faz nada: <arquivo que a ferramenta não lê>
- [ ] Hook ou script: <o quê>
- [ ] Instruções do projeto: levar <seção> para uma skill ou documento sob demanda

## Plano de medição
Tarefas: <2 ou 3 prompts fixos> · Métrica: tokens e turnos por tarefa bem-sucedida · Fonte: <tela de uso> · Quando: <depois das mudanças>
