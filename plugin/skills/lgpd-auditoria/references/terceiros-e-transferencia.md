# Terceiros e transferência internacional (art. 33)

Parte da `veritas:lgpd-auditoria`, Fase 6. Todo serviço externo que recebe dado pessoal
é operador (ou outro controlador) do dado do controlador. Se guarda ou processa
fora do Brasil, há transferência internacional, permitida só nos casos do art. 33
e regulada pela Res. CD/ANPD nº 19/2024.

## Método

1. Parta da lista de terceiros da Fase 1 (manifestos, snippets de tag, variáveis
   do `.env.example` como `SENTRY_DSN`, `POSTHOG_KEY`, `RESEND_API_KEY`, host SMTP).
2. Para cada um, leia as chamadas e escreva **o que o código manda**, campo a
   campo. "Analytics" não é resposta; `identify(user.id, { plano, data_cadastro })` é.
3. Descubra **onde processa**: a região configurada no código (host UE/EUA, opção
   `region:`, residência de dados) e a página do próprio fornecedor sobre
   suboperadores ou localização. Cite o documento usado; se não conferiu, escreva
   `não conferido`.
4. Marque o **mecanismo a confirmar** com o jurídico (art. 33 + Res. 19/2024):
   - destino com decisão de adequação da ANPD (em 30/11/2026: a União Europeia,
     Res. nº 32/2026; confira a lista atual);
   - cláusulas-padrão contratuais da ANPD (Anexo II da Res. 19/2024) no contrato
     ou DPA, sem alteração;
   - consentimento específico e em destaque para a transferência (art. 33, VIII),
     raramente o caminho certo para fornecedor essencial do produto;
   - necessidade para execução de contrato ou outros casos do art. 33, IX,
     conforme o jurídico decidir.
5. **Minimize** antes de documentar: a transferência mais barata é a que não
   acontece. Tire campos que o fornecedor não usa, troque para hospedagem na
   região quando o fornecedor oferece, use id pseudônimo no analytics.

Mecanismo "em vigor" exige documento (contrato, DPA, aditivo com as
cláusulas-padrão) confirmado pelo controlador. O que fornecedores costumam fazer
não conta.

## Tabela (vai para o relatório)

| Fornecedor | Finalidade | Dado enviado (pelo código) | Onde no código | Local de processamento (fonte) | Transferência? | Mecanismo a confirmar | Contrato/DPA | Ação |
|---|---|---|---|---|---|---|---|---|
| Rastreador de erro | relatório de falhas | id do usuário, stack trace, URL | `src/instrumentation.ts:4` | EUA (página de DPA do fornecedor, conferida em 30/11/2026) | sim | cláusulas-padrão (Res. 19/2024) no DPA | desconhecido | perguntar ao controlador; limpar corpo da requisição |
| E-mail transacional | redefinição de senha, recibos | e-mail, nome | `src/lib/mail.ts:12` | não conferido | provável | perguntar ao jurídico | desconhecido | confirmar região |
| Analytics de produto | uso | id interno, plano; **e-mail como id** | `src/lib/analytics.ts:9` | host UE na configuração | sim (UE) | adequação (UE, Res. 32/2026) | desconhecido | parar de mandar e-mail |

## Casos especiais

- **Provedores de IA (LLM)**: o prompt costuma levar conteúdo do usuário, com dado
  pessoal e até sensível. Registre: quais campos entram no prompt, se o provedor
  guarda ou treina com a entrada no plano contratado (pelos termos do provedor),
  região, e se há opção sem retenção ou regional. Tire ou pseudonimize
  identificadores antes de enviar quando a funcionalidade permitir.
- **Hospedagem e banco**: a região do banco, do storage e dos backups também é
  transferência quando fica fora do Brasil. Leia na configuração de infra
  (`fly.toml`, `vercel.json`, Terraform, `render.yaml`, região do projeto Supabase).
- **Tags no front-end** mandam dado direto do navegador: IP, dados do aparelho,
  URL da página (com o dado pessoal que estiver nela), cookies. Contam.
- **SDKs mobile** podem coletar identificadores do aparelho sozinhos; leia a
  configuração do SDK e os rótulos/manifestos de privacidade que o app declara.
- **Dado sensível** compartilhado com terceiro para vantagem econômica tem
  restrição para dado de saúde (art. 11, § 4º); marque esse fluxo como Crítico para
  o jurídico revisar.

## Achados típicos desta fase

- Fornecedor recebe mais campos do que a finalidade pede (necessidade, art. 6º, III).
- Fornecedor ausente do aviso de privacidade e do registro de operações (arts. 9º
  e 37).
- Região configurável deixada no padrão fora do Brasil sem decisão de ninguém.
- Tag carregando antes do consentimento quando a base é consentimento.
