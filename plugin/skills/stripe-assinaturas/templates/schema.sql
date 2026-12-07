-- Schema de cobrança para assinaturas + créditos no Stripe (PostgreSQL).
-- Parte da veritas-stripe-assinaturas. Adapte os nomes ao projeto; mantenha as restrições.

-- Um Customer do Stripe por usuário (ou por organização, se a cobrança for por organização).
create table billing_customers (
  user_id uuid primary key,
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);

-- Deduplicação do webhook: inserido na mesma transação dos efeitos do evento.
create table stripe_events (
  id text primary key,                         -- evt_...
  type text not null,
  received_at timestamptz not null default now()
);

-- Cache local do estado da assinatura, escrito só pela sincronização do webhook e pelo job de reconciliação.
create table subscriptions (
  id text primary key,                         -- sub_...
  user_id uuid not null,
  status text not null,                        -- trialing | active | past_due | canceled | unpaid | incomplete | ...
  price_id text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);
create index subscriptions_user_idx on subscriptions (user_id);

-- Saldo gastável. O CHECK é a última defesa contra gasto duplo.
create table credit_balances (
  user_id uuid primary key,
  balance integer not null default 0 check (balance >= 0)
);

-- Livro-razão só de inserção. `source` torna toda concessão, gasto e retirada idempotente.
create table credit_ledger (
  id bigserial primary key,
  user_id uuid not null,
  delta integer not null,
  shortfall integer not null default 0 check (shortfall >= 0), -- créditos que um reembolso/contestação não conseguiu retirar (já gastos)
  reason text not null check (reason in ('purchase','allowance','spend','release','refund','dispute','dispute_won','adjustment')),
  source text not null unique,                 -- 'checkout:cs_..', 'invoice:in_..', 'spend:<request id>', 'refund:ch_..:<amount>', 'dispute:dp_..'
  stripe_payment_intent text,
  created_at timestamptz not null default now(),
  check (delta <> 0 or shortfall > 0)
);
create index credit_ledger_user_idx on credit_ledger (user_id, created_at desc);
create index credit_ledger_pi_idx on credit_ledger (stripe_payment_intent);
