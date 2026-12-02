# Veritas — identidade (v4)

**Ideia.** Sete módulos quadrados montam um V. Seis são da cor do texto; o do vértice é vermelhão: a regra que decide. A mesma grade (5 × 4 células, célula 7, passo 8) desenha o favicon, o logotipo, a cena 3D da home e o selo do Pro.

## Arquivos

| Arquivo | Uso |
|---|---|
| `logo-mark.svg` | A marca sozinha (grafite + vermelhão). Lê em 32 px; no favicon vai sobre um quadrado grafite (`site/src/app/icon.svg`). |
| `logo-wordmark.svg` | Marca + VERITAS em contorno (Archivo, wdth 125, wght 800). Não depende de fonte instalada. |
| `logo-pro-512.png` | Quadrado 512 × 512 para a página da Agensi: marca, VERITAS e o selo PRO. |
| `tokens.json` | Cores dos dois temas, fontes e a geometria da marca. |
| `contrast.mjs` | `node brand/contrast.mjs` recalcula a tabela abaixo a partir do `tokens.json`. |

## Paleta (60-30-10)

| Papel | Escuro | Claro | Fatia |
|---|---|---|---|
| `ground` (fundo) | `#0e100f` grafite | `#f3f4f1` papel | 60 |
| `surface` / `sunken` | `#171a18` / `#212522` | `#e8eae5` / `#dcdfd8` | 30 |
| `ink` (texto) | `#efeee8` osso | `#111412` | — |
| `soft` (texto secundário) | `#a7aba3` | `#50564f` | — |
| `accent` (ação, link, foco) | `#ff5c26` vermelhão | `#b8330a` vermelhão escuro | 10 |
| `field` (seção invertida) | `#e8e6dd` osso | `#111412` grafite | faixa |
| `signal` (campo do Pro, selo) | `#ff5c26` | `#ff5c26` | uma faixa por página |

No claro o vermelhão escurece para passar como texto; o campo `signal` mantém o vermelhão puro com texto grafite nos dois temas.

## Contraste (WCAG 2.2, calculado por `contrast.mjs`)


| Escuro | fg | bg | ratio | AA text |
| | ink #efeee8 | ground #0e100f | 16.43:1 | pass |
| | ink #efeee8 | surface #171a18 | 15.09:1 | pass |
| | ink #efeee8 | sunken #212522 | 13.36:1 | pass |
| | soft #a7aba3 | ground #0e100f | 8.18:1 | pass |
| | soft #a7aba3 | surface #171a18 | 7.51:1 | pass |
| | soft #a7aba3 | sunken #212522 | 6.65:1 | pass |
| | accent #ff5c26 | ground #0e100f | 6.19:1 | pass |
| | accent #ff5c26 | surface #171a18 | 5.69:1 | pass |
| | on-accent #0e100f | accent #ff5c26 | 6.19:1 | pass |
| | on-field #0e100f | field #e8e6dd | 15.27:1 | pass |
| | on-field-soft #4a4e48 | field #e8e6dd | 6.79:1 | pass |
| | accent #ff5c26 | field #e8e6dd | 2.47:1 | fail |
| | on-signal #0e100f | signal #ff5c26 | 6.19:1 | pass |
| | on-term #efeee8 | term #060707 | 17.35:1 | pass |
| | on-term-soft #a7aba3 | term #060707 | 8.64:1 | pass |
| | signal #ff5c26 | term #060707 | 6.54:1 | pass |

| Claro | fg | bg | ratio | AA text |
| | ink #111412 | ground #f3f4f1 | 16.79:1 | pass |
| | ink #111412 | surface #e8eae5 | 15.30:1 | pass |
| | ink #111412 | sunken #dcdfd8 | 13.76:1 | pass |
| | soft #50564f | ground #f3f4f1 | 6.83:1 | pass |
| | soft #50564f | surface #e8eae5 | 6.22:1 | pass |
| | soft #50564f | sunken #dcdfd8 | 5.60:1 | pass |
| | accent #b8330a | ground #f3f4f1 | 5.41:1 | pass |
| | accent #b8330a | surface #e8eae5 | 4.93:1 | pass |
| | on-accent #ffffff | accent #b8330a | 5.97:1 | pass |
| | on-field #efeee8 | field #111412 | 15.95:1 | pass |
| | on-field-soft #a7aba3 | field #111412 | 7.94:1 | pass |
| | accent #b8330a | field #111412 | 3.10:1 | large/UI only |
| | on-signal #0e100f | signal #ff5c26 | 6.19:1 | pass |
| | on-term #efeee8 | term #0e100f | 16.43:1 | pass |
| | on-term-soft #a7aba3 | term #0e100f | 8.18:1 | pass |
| | signal #ff5c26 | term #0e100f | 6.19:1 | pass |

Os dois pares que não passam como texto (`accent` sobre `field`) não são usados assim: dentro de um campo o texto é `on-field`, e o vermelhão aparece só como bloco decorativo.

## Tipos

| Papel | Família | Eixos | Onde |
|---|---|---|---|
| Display | **Archivo** | wdth 125, wght 800 | títulos, logotipo, preço, números grandes |
| Texto | **Instrument Sans** | wght 400–700 | corpo, interface, navegação |
| Mono | **Geist Mono** | wght 400–600 | código, comandos, demos de terminal e editor — só isso |

Todas pelo `next/font/google`. As imagens de compartilhamento usam instâncias estáticas do Archivo em `site/src/lib/fonts/` (o Satori não lê fonte variável).

## Regras de uso

- Canto reto em tudo: botão, card, campo, selo. A marca é feita de blocos.
- Um vermelhão por tela: a ação principal ou o selo Pro. Um campo `signal` inteiro só no fecho da home.
- Sem gradiente, sem vidro, sem brilho, sem emoji. Separação por degrau de tom, não por linha nem sombra.
- A marca nunca é rotacionada, esticada ou contornada. Área livre ao redor: uma célula (1/5 da largura).
- Sobre fundo vermelhão, os seis blocos ficam grafite e o do vértice fica osso.
- Selo **PRO**: bloco vermelhão, Archivo expandido, letra grafite, sempre depois de "Veritas".
- Créditos que acompanham a marca: Ponytail (Dietrich Gebert, MIT), Graphify (Graphify Labs, Apache-2.0), inspirado no Prumo (St. Joseph Works).
