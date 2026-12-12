# Liquid glass — vidro na camada de navegação, nunca no conteúdo

> **Projeto que já existe?** Estas convenções valem para código novo e para
> remodelação. Em sistema legado, de cliente ou de outra equipe, a arquitetura
> do projeto manda: antes da primeira mudança, siga `veritas:projeto-existente`.
>
> **Dado pessoal?** Código que toca CPF, contato, saúde, dado financeiro ou
> credencial, e todo log, exportação ou integração, segue também a
> `veritas:lgpd`, em qualquer modo.

Liquid glass é a linguagem visual que a Apple lançou em 2025 (iOS 26 e
irmãos): controles translúcidos que desfocam e refratam o que passa por baixo,
com brilho na borda, e se fundem quando chegam perto um do outro. Usado com
critério, é um diferencial: a interface parece leve e o conteúdo ganha a tela
inteira. Usado em tudo, vira texto ilegível em cima de foto.

O que mora em outra skill e aqui só se aponta:

- contraste medido e tokens de superfície → [cores](../cores/GUIDE.md)
- metamorfose e elástico do vidro que muda de forma → [movimento](../movimento/GUIDE.md)
- arte de fundo que o vidro deixa aparecer → [direcao-de-arte](../direcao-de-arte/GUIDE.md)

## 1. Onde usar

- **Na camada que flutua sobre o conteúdo**: barra de abas, barra de
  ferramentas, cabeçalho fixo, botão flutuante, menu, folha (sheet) e popover.
- **Nunca no conteúdo**: cartão de lista, tabela, campo de formulário, bloco de
  texto. Conteúdo é opaco.
- **Uma camada de vidro por vez.** Vidro em cima de vidro perde a leitura.
- O vidro só faz sentido com algo interessante passando por baixo (foto, mapa,
  lista rolando). Sobre fundo liso, é só uma caixa cinza: use superfície
  sólida.
- Não copie a interface da Apple peça por peça (ícones, barras, layout do
  sistema): use o material, não a cara de outro produto.

## 2. Web

O CSS chega perto com translucidez + desfoque + borda de luz:

```css
.vidro {
  --vidro-alfa: 0.55;
  background: rgb(255 255 255 / var(--vidro-alfa));
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgb(255 255 255 / 0.5);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.6), /* brilho da borda de cima */
    0 8px 24px rgb(0 0 0 / 0.12);
  border-radius: 999px; /* barra e botão em pílula; folha usa raio do token */
}

@media (prefers-color-scheme: dark) {
  .vidro { background: rgb(30 30 30 / var(--vidro-alfa)); border-color: rgb(255 255 255 / 0.12); }
}

/* sem backdrop-filter: superfície sólida */
@supports not (backdrop-filter: blur(1px)) {
  .vidro { --vidro-alfa: 0.94; }
}

/* quem pediu menos transparência ao sistema */
@media (prefers-reduced-transparency: reduce) {
  .vidro { --vidro-alfa: 0.94; backdrop-filter: none; -webkit-backdrop-filter: none; }
}
```

- Cores como tokens (`--surface-glass`), não soltas no componente
  ([atomic-design](../atomic-design/GUIDE.md)).
- **Refração** (o vidro entorta o fundo) com filtro SVG de deslocamento dentro
  do `backdrop-filter` funciona hoje só em navegadores Chromium. É enfeite
  progressivo: a versão de desfoque acima é a base, e a página não pode
  depender da refração.
- `prefers-reduced-transparency` ainda não funciona no Safari nem no Firefox.
  Por isso o vidro **já nasce legível**: alfa e desfoque altos o bastante para o
  texto passar no contraste sobre o pior fundo possível.
- **Desempenho**: `backdrop-filter` custa caro, ainda mais no celular. Poucos
  elementos de vidro na tela (barra, botão flutuante), nunca em cada item de
  uma lista longa. Confira a rolagem num celular real.

## 3. React Native e Expo

- iOS 26+: `GlassView` e `GlassContainer` do `expo-glass-effect` (ou
  `@callstack/liquid-glass` fora do Expo). `GlassContainer` faz os vidros
  próximos se fundirem.
- Antes de usar, confira `isLiquidGlassAvailable()`; em iOS antigo e no
  Android o `GlassView` vira uma `View` comum, então dê a ela um fundo sólido ou
  `expo-blur` como alternativa.
- Respeite `AccessibilityInfo.isReduceTransparencyEnabled()`: com ele ligado,
  superfície sólida.
- Pacote novo é dependência: passe por `veritas:principios`.

## Proibido

- Texto de leitura (parágrafo, tabela, preço) direto sobre vidro sem contraste
  medido.
- Vidro em conteúdo, em vidro, ou em cada item de lista.
- Refração SVG como único caminho, sem a versão de desfoque.
- Ignorar o pedido de menos transparência do sistema quando a plataforma o
  expõe.

## Conferência

- [ ] Vidro só na camada de navegação, uma camada por vez.
- [ ] Contraste do texto sobre o vidro medido no fundo mais claro e no mais
      escuro que podem passar por baixo.
- [ ] Sem `backdrop-filter` ou com menos transparência pedida: superfície
      quase opaca.
- [ ] Rolagem lisa num celular real com o vidro na tela.
- [ ] RN: `isLiquidGlassAvailable()` conferido e fallback sólido no Android.

## Origem

Banco de skills do Veritas, guia `liquid-glass`. Criado em 2026-12-12 a pedido
do mantenedor, como diferencial de design. Conferido na data: docs do
`expo-glass-effect` (GlassView só no iOS 26+, fallback para View, checagem com
`isLiquidGlassAvailable` e `isReduceTransparencyEnabled`), README do
`@callstack/liquid-glass`, MDN e Chrome for Developers sobre
`prefers-reduced-transparency` (Chromium sim; Safari e Firefox não). Não
verificado em fonte oficial: o suporte a `url()` dentro de `backdrop-filter`
fora do Chromium.

Correções vão por PR no repositório, não editando a cópia local.
