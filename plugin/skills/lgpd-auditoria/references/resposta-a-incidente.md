# Roteiro de resposta a incidente

Parte da `veritas:lgpd-auditoria`, Fase 7. Dois usos: (a) auditar se o time está
pronto; (b) guiar a pessoa quando a auditoria acha dado exposto agora. Prazos e
conteúdo vêm da Res. CD/ANPD nº 15/2024 e da página de incidentes da ANPD (links
em `fontes-legais.md`). O dever de comunicar é do **controlador** (art. 48); o
operador avisa o controlador sem demora injustificada.

## Se você achar uma exposição durante a auditoria

1. **Confirme o mínimo.** O bastante para saber que é real (a rota responde sem
   login; o bucket lista). Não leia mais registros do que o necessário; não baixe
   nada.
2. **Diga agora à pessoa**, nesta conversa, em palavras simples: o que está
   exposto (categoria, não conteúdo), desde quando parece existir, e que o prazo
   do controlador pode estar correndo (3 dias úteis para ANPD e titulares a partir
   de quando se sabe do incidente que pode causar risco relevante).
3. **O detalhe fica aqui.** Commit, título de PR, card e canal de chat recebem uma
   descrição neutra ("exige login na exportação de relatório"); o caminho de
   exploração fica fora deles.
4. **Conter é decisão do controlador.** Ofereça a correção pronta numa branch;
   aplicar em produção, trocar chaves e tirar arquivo do ar acontecem quando o
   responsável mandar.
5. **Preserve a evidência.** Logs, arquivos e histórico ficam intocados; a
   apuração precisa deles.

## Auditoria de prontidão (cada lacuna vira achado)

| Capacidade | O que procurar no repositório/configuração | Exemplo de lacuna |
|---|---|---|
| Detectar | log de acesso em endpoints sensíveis, alerta de falha de login e de leitura em massa, trilha no admin e nas exportações | exportação não deixa rastro |
| Dimensionar | responder "quais titulares, quais campos, qual período" pelos logs, sem ler o dado em si | log sem id de usuário, só IP |
| Conter | feature flag ou chave de desligar exportações e integrações; troca de chaves documentada | chave do Stripe/LLM no código, sem passo de troca |
| Comunicar | modelo para ANPD e titulares; lista de contatos (encarregado, jurídico, hospedagem); canal para falar com os usuários | ninguém sabe quem protocola no SEI!ANPD |
| Registrar | registro de incidentes guardado por 5 anos, inclusive os não comunicados | não há registro |

## Linha do tempo do controlador

| Quando | O quê |
|---|---|
| Hora 0 | Soube do incidente. Abra o registro (modelo abaixo). Reúna: líder técnico, encarregado, jurídico. |
| Dia 0–1 | Contenha. Dimensione: categorias de dados, titulares, período. Avalie o risco: dado sensível, criança/adolescente/idoso, financeiro, credencial, sigilo, larga escala pesam para "risco relevante". |
| Até 3 dias úteis | Havendo risco ou dano relevante: comunique a ANPD pelo SEI!ANPD (processo "ANPD – Comunicados de Incidentes…", formulário preliminar ou completo) **e** os titulares. Legislação específica pode ter outro prazo. |
| Até 20 dias úteis da comunicação | Complemente a comunicação preliminar, fundamentada, por peticionamento intercorrente no mesmo processo. |
| Sempre | Guarde o registro por no mínimo 5 anos, comunicado ou não. |

A ANPD lembra que comunicar só a ela não cumpre o art. 48: havendo risco ou dano
relevante, os titulares também precisam ser comunicados.

## Comunicado ao titular: conteúdo mínimo (art. 9º da Res. 15/2024)

Linguagem simples, direta e individual quando dá para identificar o titular, pelo
canal que já se usa com ele. Precisa ter:

1. Natureza e categoria dos dados afetados.
2. Medidas técnicas e de segurança usadas para proteger os dados.
3. Riscos e possíveis impactos para o titular.
4. Motivo da demora, se passou do prazo.
5. Medidas tomadas ou previstas para reverter ou reduzir os efeitos.
6. Data em que se soube do incidente.
7. Contato para informações e, quando couber, o do encarregado.

Rascunho (ajuste com o jurídico):

```
Assunto: Incidente de segurança envolvendo seus dados no <Produto>

Em <data em que soubemos>, identificamos <o que aconteceu, uma frase>. Os dados
envolvidos: <categorias: e-mail e histórico de pedidos; nenhuma senha ou número de
cartão>. Esses dados eram protegidos por <medidas>. O risco possível para você é
<ex.: e-mails falsos direcionados>. O que fizemos: <contenção>. O que você pode
fazer: <passos concretos>. Dúvidas: <contato>; encarregado de dados: <contato>.
```

## Registro do incidente

Use `templates/registro-incidente.md`. Nunca coloque dado das pessoas afetadas no
registro: só contagens e categorias.

## Depois da contenção, na engenharia

- Corrigir a causa com teste de regressão.
- Procurar o mesmo padrão em outros lugares (a mesma falta de guard em outras rotas).
- Trocar toda credencial que possa ter sido lida.
- Logs necessários à apuração ficam retidos; logs que vazaram dado seguem a
  decisão do controlador.
