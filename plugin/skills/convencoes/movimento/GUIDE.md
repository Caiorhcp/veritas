# Movimento e microinterações — animar para explicar, não para enfeitar

> **Projeto que já existe?** Estas convenções valem para código novo e para
> remodelação. Em sistema legado, de cliente ou de outra equipe, a arquitetura
> do projeto manda: antes da primeira mudança, siga `veritas:projeto-existente`.
>
> **Dado pessoal?** Código que toca CPF, contato, saúde, dado financeiro ou
> credencial, e todo log, exportação ou integração, segue também a
> `veritas:lgpd`, em qualquer modo.

Toda animação responde a uma pergunta de quem usa: **"funcionou?"**, **"de onde
isso veio?"**, **"o que mudou?"** ou **"onde eu clico?"**. Animação que não
responde nenhuma das quatro sai. Este guia junta 19 princípios de UX e
animação e 10 detalhes de interface (26 itens, sem as repetições), agrupados
pela pergunta que respondem.

O que mora em outra skill e aqui só se aponta:

- movimento em página pública (entrada de seção, hero) → [direcao-de-arte](../direcao-de-arte/GUIDE.md) §5
- alvo de toque de 44×44 → [tipografia-e-espacamento](../tipografia-e-espacamento/GUIDE.md)
- transição entre rotas no React → skill `vercel-react-view-transitions`;
  lista, gesto e animação no React Native → `vercel-react-native-skills`

## Regras da casa (valem para tudo abaixo)

- **Obrigatório** respeitar `prefers-reduced-motion`. Com ele ligado,
  deslocamento, escala e mola viram troca de opacidade ou nada. No React Native,
  `AccessibilityInfo.isReduceMotionEnabled()` ou `useReducedMotion()` do
  Reanimated.
- Anime só `transform` e `opacity` (e `filter`/`clip-path` com moderação).
  Animar `top`, `left`, `width`, `height` ou `margin` recalcula o layout a cada
  quadro e trava.
- **Duração**: 100–200 ms para retorno de toque (hover, pressionar), 200–300 ms
  para abrir e fechar, até 500 ms só para mudança grande de cena. Saída mais
  rápida que entrada.
- **Curva**: entrada com `ease-out` (chega rápido, assenta devagar), saída com
  `ease-in`. `linear` só para progresso e rotação contínua.
- A tela funciona e parece pronta **sem** animação. Biblioteca nova (Motion,
  GSAP, Reanimated) é dependência: passe por `veritas:principios`. CSS
  (`transition`, `@keyframes`, `@starting-style`, View Transitions) resolve a
  maior parte.

## 1. "Funcionou?" — retorno e tempo

1. **Limite de Doherty (400 ms).** Toda ação dá retorno visível em menos de
   400 ms: o botão afunda, o item muda de estado, o spinner aparece. Se o
   servidor demora mais, mostre o resultado antes (atualização otimista) e
   desfaça se falhar.
2. **Tela esqueleto.** Carregamento de lista, cartão ou página mostra a forma do
   conteúdo em cinza no lugar, não um spinner no meio da tela vazia. O
   esqueleto tem o mesmo tamanho do conteúdo real, para nada pular quando ele
   chegar. Abaixo de ~300 ms, não mostre nada: esqueleto que pisca é pior.
3. **Ilusão de trabalho.** Espera longa (gerar relatório, buscar preço, montar
   proposta) fica mais aceitável quando a tela mostra o que está sendo feito:
   "Lendo 3 arquivos… Calculando impostos… Pronto". As etapas mostradas são as
   **reais**; etapa inventada para parecer esforço é mentira na interface.
4. **Pulsar e confirmar.** Ação concluída ganha um pulso curto (escala 1 → 1,05
   → 1, ~200 ms) e o ícone troca para o de confirmado (✓). Um pulso, não um
   loop.
5. **Cartão que expande ao confirmar.** Ao aceitar ou concluir algo, o próprio
   cartão cresce e mostra o resultado (resumo, próximo passo) em vez de abrir um
   alerta por cima. A pessoa continua olhando para o mesmo lugar.
6. **Números rolando.** Valor que muda (saldo, contador, total do carrinho) rola
   do antigo para o novo em vez de trocar seco, assim o olho percebe a mudança.
   Use `font-variant-numeric: tabular-nums` para os dígitos não dançarem, e
   anime só quando o número muda por ação da pessoa, não a cada carregamento.

## 2. "De onde isso veio?" — continuidade

7. **Noção de origem.** O que abre cresce a partir de quem o abriu: o menu sai
   do botão, o popover do ícone, o modal do cartão clicado. No CSS,
   `transform-origin` apontando para o gatilho. Nada aparece "do nada" no centro
   quando o gatilho está no canto.
8. **Elemento compartilhado.** Quando a miniatura vira a página de detalhe, a
   mesma imagem viaja de uma posição para a outra. Na web, View Transitions API
   com `view-transition-name` igual nos dois estados; no Next.js e React, veja
   `vercel-react-view-transitions`.
9. **Metamorfose.** Um elemento vira o próximo estado em vez de sumir e dar lugar
   a outro: o botão "Enviar" vira o spinner, que vira o ✓; o ícone de menu vira
   o X. A forma muda, o lugar não.
10. **Revelar com máscara.** Imagem ou bloco que entra aparece por uma máscara
    que se abre (`clip-path: inset()` animado), não deslizando por cima do
    texto. Imagem só se revela depois de carregada.
11. **Escurecer o fundo.** Ao abrir modal ou gaveta, o fundo escurece (camada
    preta a 40–60% de opacidade) para dizer "o resto está em pausa". Clique no
    fundo e `Esc` fecham. Use `<dialog>` com `::backdrop` antes de montar o seu.
12. **Entrada em sequência.** Itens de uma lista entram um após o outro com
    30–60 ms de intervalo, no máximo uns 8 itens animados; o resto aparece
    junto. Sequência longa vira espera.
13. **Ícone com desfoque.** Troca de ícone no mesmo lugar (copiar → copiado,
    play → pause) passa por um desfoque rápido (`filter: blur(4px)` + opacidade
    + escala, ~150 ms) em vez de trocar seco ou girar.
14. **Cegueira à mudança.** O olho não percebe uma troca instantânea fora do
    ponto de atenção. Toda mudança que a pessoa precisa notar (item adicionado,
    erro num campo acima, total atualizado) tem transição ou destaque breve. O
    inverso também vale: o que não importa muda sem chamar atenção.

## 3. "Isso parece real?" — física e gesto

15. **Antecipação.** Antes de um movimento grande, um pequeno recuo no sentido
    contrário (o cartão desce 2px antes de subir para sair). Sinaliza o que vai
    acontecer. Use em gesto e celebração, não em todo clique.
16. **Esmagar e esticar.** Objeto que bate ou é pressionado achata um pouco e
    volta (escala 1 → 0,95 no toque). Dá peso. Volume aproximadamente constante:
    se achata na altura, alarga na largura.
17. **Exagero.** Em momento de celebração (meta batida, compra concluída), o
    movimento pode ser maior que o físico. Em tela de trabalho, nunca.
18. **Efeito elástico.** Mola com leve passagem do ponto final ao abrir gaveta,
    soltar item arrastado ou puxar além do limite da lista. Mola curta e
    amortecida; balançar três vezes é brinquedo. No CSS, `linear()` com pontos
    de mola ou `cubic-bezier(.34,1.56,.64,1)`.
19. **Arremesso.** Gesto rápido (deslizar para descartar, jogar a gaveta) usa a
    **velocidade** do dedo, não só a distância: um peteleco curto e rápido
    fecha; arrasto lento e curto volta ao lugar.
20. **Rolagem com encaixe.** Carrossel e galeria param inteiros num item, não
    no meio de dois: `scroll-snap-type: x mandatory` no contêiner e
    `scroll-snap-align: start` nos itens. Não use no rolar da página inteira.
21. **Movimento interrompível.** A pessoa pode mudar de ideia no meio: fechar o
    menu que ainda está abrindo, arrastar de volta. Use `transition` (que parte
    do estado atual) em vez de `@keyframes` (que recomeça do zero) para estados
    que vão e voltam. Nunca bloqueie clique enquanto anima.

## 4. "Onde eu clico?" — decisão e atenção

22. **Lei de Fitts.** Quanto maior e mais perto, mais rápido de acertar. Ação
    principal grande e perto de onde o dedo ou o mouse já está (no celular, na
    metade de baixo da tela). Ação destrutiva longe da principal.
23. **Lei de Hick.** Cada opção a mais aumenta o tempo de decisão. Mostre as
    3–5 opções que resolvem a maioria e esconda o resto em "Mais"; divida
    escolha longa em etapas (ver [formularios-e-login](../formularios-e-login/GUIDE.md)).
24. **Efeito Von Restorff.** O que é diferente é lembrado. **Um** destaque por
    tela (o botão principal, o plano recomendado); dois destaques anulam um ao
    outro. Combina com o 10% de [cores](../cores/GUIDE.md).
25. **Uso frequente.** Quanto mais vezes por dia a pessoa faz uma ação, menos
    ela deve animar: atalho de teclado, troca de aba e menu de contexto abrem
    na hora. Animação que encanta na primeira vez irrita na centésima.
26. **Regra do pico e do fim.** A lembrança de uma experiência é o pior (ou
    melhor) momento e o final. Capriche no fim do fluxo (tela de sucesso clara,
    próximo passo) e no momento de maior tensão (pagamento, envio). Não gaste
    animação no meio.

## Proibido

- Animação em loop sem fim em tela de trabalho (só indicador de carregamento).
- Bloquear a interface enquanto a animação roda.
- Esqueleto, spinner ou "ilusão de trabalho" escondendo tempo que podia ser
  cortado: primeiro deixe rápido, depois disfarce o que sobrar.
- Ignorar `prefers-reduced-motion` ou não ter estado final sem animação.
- Animar propriedade de layout (`width`, `height`, `top`, `margin`).

## Conferência

- [ ] Toda ação dá retorno em menos de 400 ms.
- [ ] Cada animação responde a uma das quatro perguntas.
- [ ] O que abre sai de quem o abriu; o que muda de lugar viaja, não teleporta.
- [ ] Estados que vão e voltam usam `transition` e podem ser interrompidos.
- [ ] Ação frequente abre sem animação.
- [ ] Com `prefers-reduced-motion: reduce`, nada se desloca sem necessidade.

## Origem

Banco de skills do Veritas, guia `movimento`. Criado em 2026-12-12 a partir de
dois posts do Instagram enviados pelo mantenedor ("19 princípios de UX e
animação" e "10 detalhes de design"):
[DgydnIIstcp](https://www.instagram.com/p/DgydnIIstcp/),
[Dg1Ewm8M9PQ](https://www.instagram.com/p/Dg1Ewm8M9PQ/),
[Dg06bz9Mhxk](https://www.instagram.com/p/Dg06bz9Mhxk/),
[Dg1CcgPszkw](https://www.instagram.com/p/Dg1CcgPszkw/). Os vídeos não foram
assistidos pela IA: a lista de tópicos veio do resumo do mantenedor, e o texto e
as regras são da casa. Conferido na data: limite de Doherty de 400 ms (Laws of
UX, Jon Yablonski). Os princípios de antecipação, esmagar e esticar e exagero
vêm dos 12 princípios da animação da Disney (Thomas e Johnston).

Correções vão por PR no repositório, não editando a cópia local.
