# Catálogo, Checkout e clientes

Parte da `veritas:stripe-assinaturas`. Conferido em docs.stripe.com em 30/11/2026.

## Produtos e preços

| Você vende | Objetos no Stripe | Observações |
|---|---|---|
| Plano mensal / anual | 1 Product por plano, 1 Price recorrente por intervalo | O anual é outro Price do mesmo Product |
| Pacote de créditos (ex.: 50) | 1 Product "Créditos", 1 Price avulso por pacote | A quantidade de créditos fica na configuração do servidor, junto da chave do preço |
| Compra por crédito com quantidade escolhida | 1 Price avulso por crédito | `line_items[].adjustable_quantity` no Checkout deixa o comprador escolher dentro dos limites que você define |
| Franquia mensal incluída no plano | nada no Stripe | Concedida pelo seu código no `invoice.paid` (ver acesso e créditos) |

**Referencie preços no código por chave, não pelo id literal.** Duas opções:

- `lookup_key` em cada Price (`pro_mensal`, `creditos_50`) e resolução com
  `stripe.prices.list({ lookup_keys: [...] })` (com cache em memória). Mesmo código
  em teste e produção; só o catálogo muda.
- Uma variável de ambiente por preço (`STRIPE_PRICE_PRO_MENSAL`). Simples, mas cada
  ambiente precisa do seu conjunto, e variável faltando tem de quebrar na
  inicialização, não no checkout.

Se as regras do plano também vivem no código (cotas, créditos por pacote, preço
exibido), mantenha um único objeto de configuração e um teste que compara com o
catálogo do Stripe em modo de teste, para a tela nunca mostrar um preço enquanto o
Stripe cobra outro.

**`price_data` inline** (valor calculado pelo servidor na criação da sessão) é
escolha válida quando o preço depende de regra (por exemplo, crédito mais barato
para assinante). Continua no servidor, então a invariante 1 vale; o custo é não ter
um Price de catálogo para relatórios no painel.

## Checkout ou Elements

| | Checkout (página hospedada ou embutida) | Elements (Payment Element na sua página) |
|---|---|---|
| Esforço | Baixo: cria a Session, redireciona ou monta | Maior: você cria Subscription/PaymentIntent, confirma no cliente, trata `requires_action` |
| Meios de pagamento | Liga no painel; boleto e Pix (confirmação posterior) suportados | Você monta o fluxo de cada meio |
| Assinatura | `mode: "subscription"` | Subscription com `payment_behavior: "default_incomplete"` e confirmação do pagamento da primeira fatura |
| Visual | Do Stripe, configurável | Todo seu |
| Escolha quando | Padrão para planos de SaaS e pacotes de crédito | O pagamento precisa morar dentro de um fluxo próprio de várias etapas |

Comece pelo Checkout. Elements só com motivo escrito; o lado do webhook não muda.

## Cliente ↔ usuário

Um usuário (ou uma organização, se a cobrança for por organização) = um Customer.

```sql
create table billing_customers (
  user_id uuid primary key references users(id),
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);
```

- Crie o Customer no cadastro ou no primeiro checkout, com `metadata: { user_id }`
  e uma **chave de idempotência** derivada do id do usuário
  (`customer-create-<userId>`), para um clique duplo não criar dois.
- Passe `customer` (não só `customer_email`) em toda Checkout Session de usuário
  logado, para pagamentos, faturas e portal apontarem para o mesmo Customer.
- Ponha também `client_reference_id: user.id` na Session: o webhook acha o usuário
  mesmo antes de a linha de vínculo existir.
- Em assinatura, `subscription_data.metadata` é copiado para a Subscription criada;
  o `metadata` da Session fica só na Session. Ponha o id do usuário nos dois quando
  precisar nos dois.
- O webhook acha o usuário pelo `stripe_customer_id` primeiro e pelo
  `metadata.user_id` depois. Nunca pelo e-mail: e-mail muda, e duas contas podem
  ter o mesmo.
- Metadata guarda id, não dado pessoal.

## Criando a Checkout Session (forma)

Assinatura:

```ts
await stripe.checkout.sessions.create({
  mode: "subscription",
  customer: customerId,
  client_reference_id: user.id,
  line_items: [{ price: priceId, quantity: 1 }],
  subscription_data: { metadata: { user_id: user.id } },
  success_url: `${origem}/cobranca?checkout=ok`,
  cancel_url: `${origem}/precos?checkout=cancelado`,
});
```

Pacote de créditos:

```ts
await stripe.checkout.sessions.create({
  mode: "payment",
  customer: customerId,
  client_reference_id: user.id,
  line_items: [{ price: pacote.priceId, quantity: 1 }],
  metadata: { kind: "credits", credits: String(pacote.creditos), user_id: user.id },
  success_url: `${origem}/cobranca?checkout=ok`,
  cancel_url: `${origem}/precos?checkout=cancelado`,
});
```

O `credits` do metadata foi escrito pelo seu servidor e volta dentro de um evento
assinado, então o webhook pode confiar nele. Nunca copie para lá um valor do corpo
da requisição.

Antes de abrir um Checkout de assinatura, consulte a tabela local de assinaturas:
quem já tem plano ativo vai para o portal ou para o fluxo de upgrade, não para uma
segunda assinatura.

## Portal do cliente

Página do Stripe onde o cliente troca o cartão, vê faturas, troca de plano e
cancela (na hora ou no fim do período), conforme você configurar.

- Configure no painel (teste e produção são separados) ou pela API.
- Abra com `stripe.billingPortal.sessions.create({ customer, return_url })` numa
  server action e redirecione. Sessão não usada expira, então crie uma por clique.
- Troca de plano no portal tem limites (por exemplo, assinatura com vários
  produtos ou cobrança por uso não pode ser alterada lá). Se liberar a troca, a
  lista de produtos do portal precisa bater com a configuração de planos.
- O portal não abre dentro de iframe.

Docs: https://docs.stripe.com/customer-management

## Segurança nesta camada

- Chave secreta só no servidor (`STRIPE_SECRET_KEY`, nunca numa variável
  `NEXT_PUBLIC_`). O navegador só vê a chave publicável.
- Prefira **chave restrita** (`rk_`) só com as permissões que o app usa (Checkout
  Sessions, Customers, Subscriptions, leitura de Prices, Billing Portal, Refunds se
  você reembolsa). https://docs.stripe.com/keys
- Limite a criação de sessão por usuário (rate limit).
- Use chave de idempotência nas criações que um reenvio poderia duplicar (cabeçalho
  `Idempotency-Key`; o Stripe pode descartar chaves com mais de 24 horas).
  https://docs.stripe.com/api/idempotent_requests
