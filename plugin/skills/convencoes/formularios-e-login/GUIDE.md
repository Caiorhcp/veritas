# Formulários e tela de login — uma pergunta por vez, um toque para entrar

> **Projeto que já existe?** Estas convenções valem para código novo e para
> remodelação. Em sistema legado, de cliente ou de outra equipe, a arquitetura
> do projeto manda: antes da primeira mudança, siga `veritas:projeto-existente`.
>
> **Dado pessoal?** Código que toca CPF, contato, saúde, dado financeiro ou
> credencial, e todo log, exportação ou integração, segue também a
> `veritas:lgpd`, em qualquer modo.

Formulário longo numa tela só assusta; tela de login cheia de abas e texto faz
pensar. Este guia cobre os dois casos mais comuns: o **formulário de contato ou
orçamento** de página pública e a **tela de entrada** de um app ou sistema.

O que mora em outra skill e aqui só se aponta:

- retorno, transição entre etapas e o limite de 400 ms → [movimento](../movimento/GUIDE.md)
- campo, rótulo, espaço e alvo de toque de 44×44 → [tipografia-e-espacamento](../tipografia-e-espacamento/GUIDE.md)
- nome e celular são dado pessoal → `veritas:lgpd` (finalidade, aviso,
  nada em log)
- autenticação de verdade (sessão, OAuth, tokens) → o blueprint da stack

## 1. Formulário de contato em etapas

Para captar contato (orçamento, agendamento, "fale conosco"), o formulário é
**uma pergunta por tela**, na ordem:

1. **Objetivo**: o que a pessoa quer ("Quero um site", "Quero um orçamento de
   reforma"). Opções em botões grandes; um toque escolhe e avança.
2. **Motivo**: por que agora, ou qual o contexto ("Abrindo empresa", "O site
   atual está velho"). Também em botões, com uma opção "Outro" que abre um
   campo curto.
3. **Celular**: com DDD, já com máscara.
4. **Nome**: só o primeiro nome basta, se não houver motivo para o completo.

As perguntas fáceis e sem dado pessoal vêm primeiro: quem já escolheu o
objetivo e o motivo investiu e termina o resto. Pedir celular na primeira tela
espanta.

**Regras de cada etapa:**

- Barra ou texto de progresso ("2 de 4") no topo.
- Botão "Voltar" que guarda o que já foi respondido.
- `Enter` avança; o foco vai para o campo da etapa nova.
- Validação na hora de avançar, com a mensagem embaixo do campo, nunca num
  alerta. Erro diz o que fazer ("Falta o DDD"), não só "inválido".
- Celular: `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`; nome:
  `autocomplete="given-name"`. O teclado certo abre sozinho e o navegador
  preenche.
- Transição curta entre etapas (a próxima entra pela direita, a anterior sai
  pela esquerda, 200–250 ms), respeitando `prefers-reduced-motion`.
- Na última etapa, perto do botão de enviar: uma linha dizendo para que o
  contato será usado e o link para a política de privacidade.

**Envio**, um dos dois (ou os dois, a pessoa escolhe):

- **WhatsApp**: monte a mensagem com as respostas e abra
  `https://wa.me/55DDDNUMERO?text=` + `encodeURIComponent(mensagem)`. Não
  precisa de servidor; a pessoa confere o texto e envia do próprio WhatsApp. O
  número é o da empresa, configurado em variável de ambiente pública, não
  espalhado no código.
- **E-mail**: envio pelo servidor (Server Action, rota de API, view Django)
  com um provedor transacional (Resend, SES, Postmark). Nunca `mailto:` como
  único caminho: depende de ter um programa de e-mail configurado. Valide de
  novo no servidor, aplique limite de envios por IP e um campo-armadilha
  (honeypot) contra robô.

**Depois de enviar**: tela de sucesso clara (o que acontece agora, em quanto
tempo), não um alerta. É o "fim" da regra do pico e do fim ([movimento](../movimento/GUIDE.md)).

**Proibido**: logar nome e celular no console ou no servidor; guardar as
respostas em `localStorage`; enviar para planilha ou CRM de terceiro sem
registrar a finalidade (`veritas:lgpd`).

## 2. Tela de login

A tela de entrada tem um trabalho: pôr a pessoa para dentro com o menor número
de toques.

1. **Sem abas "Entrar / Criar conta".** Um fluxo só: o mesmo botão entra ou
   cria a conta. Quem não tem conta descobre isso depois, não antes.
2. **Google e Apple no topo**, como os primeiros botões. Siga o guia de marca de
   cada um (logotipo, cor e texto oficiais: "Continuar com o Google",
   "Continuar com a Apple"). App de iPhone que oferece login com Google precisa
   oferecer também uma opção equivalente com privacidade, como o Sign in with
   Apple (App Store Review Guidelines 4.8).
3. **E-mail vira um botão só**: "Continuar com e-mail". O campo aparece depois
   do toque (código ou link mágico de preferência; senha, se o produto exigir).
4. **Sem texto de venda.** Nada de parágrafo explicando o produto, lista de
   benefícios ou "Bem-vindo de volta! Faça login para continuar". Logo, os
   botões e pronto.
5. **Arte de verdade no fundo**, e o formulário embaixo. Foto, ilustração ou
   imagem do produto que só podia ser deste cliente ([direcao-de-arte](../direcao-de-arte/GUIDE.md)),
   não gradiente genérico. Os botões descem para a metade de baixo da tela,
   perto do polegar (lei de Fitts). Contraste dos botões medido sobre a arte;
   se precisar, uma camada escura atrás deles.
6. **Termos de uso e privacidade no rodapé**, em uma linha: "Ao continuar, você
   concorda com os Termos e a Política de Privacidade", com os dois links.
7. **Etiqueta de último acesso.** Uma etiqueta discreta "Usado por último" no
   botão do método que a pessoa usou da última vez. Guarde **só o nome do
   método** (`google`, `apple`, `email`) em `localStorage`, nunca o e-mail ou o
   nome da pessoa.

```tsx
// depois de um login bem-sucedido
localStorage.setItem("ultimo-login", "google"); // só o método

// na tela de login
const ultimo = typeof window !== "undefined" ? localStorage.getItem("ultimo-login") : null;
```

No React Native, `expo-secure-store` não é necessário para isso: o método não
é segredo; `AsyncStorage` basta.

## Conferência

- [ ] Formulário de contato: uma pergunta por tela, objetivo → motivo →
      celular → nome, com progresso e "Voltar".
- [ ] Celular e nome com `autocomplete` e teclado certo.
- [ ] Envio por WhatsApp (`wa.me`) ou e-mail pelo servidor, com validação no
      servidor e limite de envios.
- [ ] Aviso de finalidade e link de privacidade antes de enviar; nada de dado
      pessoal em log.
- [ ] Login: sem abas, Google e Apple primeiro, e-mail como botão único, sem
      texto de venda.
- [ ] Arte real no fundo, botões na metade de baixo, contraste medido.
- [ ] Termos e privacidade no rodapé; etiqueta "Usado por último" guarda só o
      método.

## Origem

Banco de skills do Veritas, guia `formularios-e-login`. Criado em 2026-12-12 a
partir de posts do Instagram enviados pelo mantenedor (formulário em etapas e
tela de login):
[DgydnIIstcp](https://www.instagram.com/p/DgydnIIstcp/),
[Dg1Ewm8M9PQ](https://www.instagram.com/p/Dg1Ewm8M9PQ/),
[Dg06bz9Mhxk](https://www.instagram.com/p/Dg06bz9Mhxk/),
[Dg1CcgPszkw](https://www.instagram.com/p/Dg1CcgPszkw/). Os vídeos não foram
assistidos pela IA: os tópicos vieram do resumo do mantenedor, e o texto e as
regras são da casa. Conferido na data: App Store Review Guidelines 4.8 (Login
Services), atributos `autocomplete` e `inputmode` (MDN). Não verificado em
fonte oficial: o efeito da ordem das perguntas na taxa de conclusão.

Correções vão por PR no repositório, não editando a cópia local.
