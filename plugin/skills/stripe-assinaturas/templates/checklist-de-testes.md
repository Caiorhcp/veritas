# Checklist de testes da cobrança

Marque cada um: ✅ passou · ❌ falhou (id do achado) · N/A (motivo). Só sandbox.

## Automatizados (CI)

- [ ] Assinatura válida → 200; corpo adulterado → 400; sem cabeçalho → 400.
- [ ] Mesmo evento entregue duas vezes → efeito uma vez.
- [ ] Dois eventos diferentes para a mesma sessão de checkout (`completed` +
      `async_payment_succeeded`) → créditos uma vez.
- [ ] `checkout.session.completed` com `payment_status=unpaid` → nenhum crédito.
- [ ] `customer.subscription.updated` processado depois do `.deleted` → o status
      local final é o que o Stripe tem agora.
- [ ] `invoice.paid` duas vezes → franquia uma vez.
- [ ] Dois gastos simultâneos do último crédito → um passa, saldo 0.
- [ ] Gasto reenviado com o mesmo id de requisição → cobrado uma vez.
- [ ] Reembolso parcial e depois total → retirado no total = créditos concedidos.
- [ ] Reembolso depois de gastar → saldo 0, `shortfall` registrado.
- [ ] Contestação aberta → créditos retirados; contestação ganha → devolvidos.
- [ ] Erro no tratamento → 500 e o id do evento **não** fica gravado.
- [ ] Preço/créditos não mudam pelo corpo da requisição (mande payload adulterado
      para a ação de checkout).

## Manuais, sandbox (Stripe CLI encaminhando)

- [ ] Assinar com `4242…` → acesso liberado depois do webhook, não antes.
- [ ] Comprar pacote de créditos → saldo sobe uma vez; recarregar a página de
      sucesso → nada muda.
- [ ] Boleto ou Pix (se ligados) → nada até o `async_payment_succeeded`.
- [ ] Upgrade → proporcional como configurado; acesso ao plano novo depois da
      sincronização.
- [ ] Cancelar no fim do período pelo portal → acesso até o fim do período, depois
      removido (test clock).
- [ ] Renovação com `4000 0000 0000 0341` (test clock) → `past_due`, e-mail enviado,
      acesso conforme a carência.
- [ ] Renovação com 3DS usando `4000 0027 6000 3184` → fluxo de ação necessária.
- [ ] Excluir a conta no app → assinatura cancelada no Stripe.
- [ ] Job de reconciliação acha e corrige uma linha local quebrada de propósito.
