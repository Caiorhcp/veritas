# Design system mobile

A ordem importa: tokens, depois o hook de tema, depois os componentes de baixo para cima.
Componente escrito antes dos tokens termina com valores crus que ninguém limpa.

## 1. Papéis de cor (60-30-10)

Defina papéis, não matizes. Cada papel existe em `light` e `dark` em `src/theme/tokens.ts`.

| Orçamento | Papéis | Uso |
| --------- | ------ | --- |
| ~60% | `background`, `surface` | telas, cards, inputs |
| ~30% | `text`, `textMuted`, `border` | conteúdo, divisórias, contornos |
| ~10% | `primary` (+ `onPrimary`) | a ação principal da tela, foco, links |
| quando preciso | `danger`, depois `success`, `warning` | estados, nunca decoração |

- O modo escuro é uma paleta própria, não uma inversão: `primary` menos saturado, superfícies
  mais claras que o fundo para dar profundidade (sombra quase não aparece no escuro).
- Contraste: 4,5:1 para pares de texto, 3:1 para borda de input e texto grande. O teste do
  starter calcula isso; acrescente todo par novo que você criar.
- `useTheme()` lê `useColorScheme()`; `userInterfaceStyle: "automatic"` no app config e o
  `expo-system-ui` no Android fazem a configuração do sistema chegar ao app.

## 2. Tipografia

- Cinco degraus bastam para começar: caption 12, label 14, body 16, title 22, display 30
  (pontos), cada um com sua altura de linha.
- A escala de fonte fica ligada (`allowFontScaling` padrão). Ponha teto só em texto grande com
  `maxFontSizeMultiplier` (no starter: 1,4 no display, 1,6 no title, 2 no resto).
- O layout precisa sobreviver ao maior tamanho de acessibilidade: nada de altura fixa em
  contêiner de texto, linhas quebram, botões crescem na vertical (`minHeight`, nunca `height`).
- Fontes próprias com `expo-font` (o config plugin embute no build); mantenha um fallback do
  sistema e teste nas duas plataformas, porque as métricas mudam.

## 3. Espaçamento, raios, elevação

- Grade de 4 pontos: `xs 4, sm 8, md 12, lg 16, xl 24, xxl 32`. Padding da tela `lg`, espaço
  entre campos `lg`, dentro de um controle `md`.
- Raios: `sm 6` (chips), `md 10` (botões, inputs, cards), `lg 16` (sheets), `pill`.
- Tokens de elevação levam `elevation` do Android e `shadow*` do iOS juntos; use no máximo dois níveis.

## 4. Níveis atômicos

| Nível | Exemplos no starter | Regras |
| ----- | ------------------- | ------ |
| Atoms | `AppText`, `Button`, `TextField` | só tokens; cuidam das próprias props de acessibilidade |
| Molecules | `FormField` (rótulo + input + erro) | composição de atoms, sem busca de dados |
| Organisms | `SignInForm`, `ProjectList` (em `features/`) | conhecem o domínio; dados por props ou hooks da feature |
| Templates | `Screen` (área segura, fundo, teclado) | só layout, sem domínio |
| Telas | `src/app/*.tsx` | compõem um template e organismos |

Quando um componente ganha a quinta prop booleana, divida em variantes ou componha com children.

## 5. Contrato de acessibilidade

Todo elemento interativo tem:

- `accessibilityRole` (`button`, `link`, `switch`, `checkbox`, `header` em títulos, `alert` em
  erros) e `accessibilityLabel` quando o texto visível não basta (botões só com ícone).
- `accessibilityState` para `disabled`, `busy`, `checked`, `selected`, `expanded`.
- Alvo ≥ 44×44 pt (iOS) e 48×48 dp (Android): `minHeight: minTouch` e `hitSlop` nos ícones pequenos.
- Erros anunciados: `accessibilityLiveRegion="polite"` (Android) e papel `alert`; no iOS, também
  `AccessibilityInfo.announceForAccessibility` em falha de envio, se preciso.
- Conteúdo agrupado (`accessible` numa linha) é lido como um item; imagem decorativa não tem rótulo.
- Respeite movimento reduzido (`AccessibilityInfo.isReduceMotionEnabled` ou o `useReducedMotion`
  do Reanimated) em tudo que for além de um fade.
- A ordem de foco segue a ordem de leitura; nenhuma informação só por cor.

## Checklist

- [ ] Nenhum hex, tamanho de fonte ou número de espaçamento cru fora de `theme/` (procure `#` e dígitos em `style`).
- [ ] Os dois esquemas passam no teste de contraste; pares novos acrescentados a ele.
- [ ] Todo elemento tocável tem papel, rótulo, estado e alvo de 48 pontos.
- [ ] Maior fonte do sistema: nenhum texto cortado ou sobreposto nas telas-chave.
- [ ] VoiceOver e TalkBack percorrem cada tela-chave numa ordem que faz sentido.
- [ ] Áreas seguras respeitadas em aparelhos com notch e no edge-to-edge do Android.
- [ ] Capturas das telas-chave no claro, no escuro e na maior fonte anexadas ao PR.
