# Padrões de desperdício (catálogo da auditoria)

Confira cada padrão contra a transcrição. Registre: ocorreu (onde e quanto), não ocorreu, ou não dá para saber com esta evidência (diga o que mostraria). Estimativas são aproximadas: conte linhas ou caracteres da saída que entrou no contexto, e lembre que cada turno seguinte a reenvia.

| # | Padrão | Como aparece na transcrição | Correção |
|---|---|---|---|
| D1 | **Passeio pela árvore** | Muitas listagens de pasta e aberturas de arquivo no começo, antes de qualquer busca, para "entender o projeto" | Briefing; busca antes de abrir |
| D2 | **Arquivo inteiro para ver uma função** | Abrir um arquivo grande para olhar um símbolo, antes de buscar ou quando a busca já deu a linha | Ler um trecho em volta do resultado da busca |
| D3 | **Arquivo gerado ou vendorizado lido** | Lockfiles, `dist/`, `.next/`, `node_modules/`, bundles minificados, relatórios de cobertura, snapshots nos resultados | Excluir nas buscas; regras de ignorar/negar da ferramenta (`notas-por-ferramenta.md`) |
| D4 | **Reler depois de editar** | O mesmo arquivo aberto logo depois de uma edição bem-sucedida, sem mudança externa no meio | Confiar no retorno da edição; rodar o teste mirado |
| D5 | **Leituras idênticas repetidas** | O mesmo arquivo (ou trecho) lido várias vezes na sessão sem ter mudado | Anotar o que aprendeu; reler só trecho alterado |
| D6 | **Suíte inteira durante a iteração** | Todos os testes a cada mudancinha, ou rodados de novo sem nada mudar "para garantir" | Mirar arquivo ou nome do teste; suíte inteira uma vez no fim |
| D7 | **Saída de comando sem corte** | Centenas de linhas de teste passando, progresso de instalação, tabela de rotas do build, avisos de depreciação | Reporter quieto/de pontos, só falhas, `tail`; veja `saida-de-comandos.md` |
| D8 | **Log colado no raciocínio** | Log longo de servidor ou CI colado pela pessoa ou buscado inteiro, e analisado todo | Filtrar (erros, últimas N linhas, primeira falha) ou resumo por subagente |
| D9 | **Uma chamada por turno para trabalho independente** | Turnos seguidos, cada um com uma busca ou leitura que não dependia da anterior | Juntar chamadas independentes num turno |
| D10 | **Trabalho barulhento no contexto principal** | Exploração grande, leitura de documentação ou triagem de log feita ali mesmo quando só se precisava de uma resposta curta | Subagente com formato de resposta |
| D11 | **Sessão à deriva** | Várias tarefas sem relação na mesma conversa longa; o começo não tem nada a ver com a tarefa atual | Sessão nova por tarefa sem relação; nota de passagem |
| D12 | **Quebra de cache no meio da tarefa** | Troca de modelo, mudança de esforço, conectar/remover servidor de ferramentas ou ligar/desligar plugin no meio de uma tarefa | Escolher modelo e esforço no começo; mexer em ferramentas entre tarefas |
| D13 | **Instrução fixa grande demais** | Arquivo de instruções do projeto com fluxos longos, documentação colada ou histórico, carregado em toda sessão | Briefing curto; fluxos em skills ou documentos sob demanda |
| D14 | **Redescobrir o que já se sabia** | O agente descobre o comando de teste, a configuração de ambiente ou uma armadilha que outra sessão já tinha resolvido | Pôr em "Comandos" ou "Armadilhas" do briefing |
| D15 | **Repetir caminho descartado** | Uma sessão nova tenta o que a anterior já tinha abandonado | Nota de passagem com "Descartado" |
| D16 | **Pensar demais em trabalho mecânico** | Esforço máximo ou modelo mais forte para renomear, formatar ou gerar boilerplate | Esforço menor ou modelo mais leve no mecânico |
| D17 | **Servidores e integrações sem uso** | Muitos servidores MCP ou integrações conectados sem uso na sessão | Desligar o que a tarefa não usa (`notas-por-ferramenta.md`) |
| D18 | **Imagens e capturas acumulando** | Muitas capturas de tela ao longo dos turnos quando uma bastaria | Anexar a que importa; descrever o resto em texto |

## Estimando

Regra grosseira: tokens ≈ caracteres ÷ 4 para texto em inglês e código; português e símbolos densos costumam render mais tokens por caractere. É heurística, não tokenizador; marque sempre "estimado". Quando só houver contagem de linhas, use estes padrões para as estimativas ficarem coerentes entre auditorias:

| Tipo de saída | Caracteres por linha (padrão) |
|---|---|
| Código | 40 |
| Lockfile | 35 |
| Saída de teste | 45 |
| Documentação / Markdown | 60 |
| Log de servidor ou CI | 120 |

- **Padrões de tamanho** (D2–D8, D10, D13, D18): estime a saída que entrou no contexto.
- **Padrões de turno** (D1, D9, D11, D12, D14, D15): conte os turnos ou chamadas a mais; cada turno a mais reenvia o contexto inteiro, quase todo ao preço de cache. Uma quebra de cache (D12) reprocessa o contexto inteiro uma vez a preço cheio. Dê tamanho qualitativo (pequeno / médio / grande em relação à sessão), a não ser que a ferramenta mostre números.
- Multiplique pelos turnos seguintes só como teto do custo de reenvio, e diga que o cache cobra a maior parte a preço menor.
- Se o total estimado passa do que cabe numa janela de contexto, a sessão foi compactada ou truncada em algum ponto; diga isso, porque compactar já é um pedido grande.
- Quando a ferramenta mostrar números reais (veja `medicao.md`), prefira-os e use estimativa só para repartir por causa.
