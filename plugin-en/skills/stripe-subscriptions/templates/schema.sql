-- Billing schema for Stripe subscriptions + credits (PostgreSQL).
-- Part of veritas-stripe-subscriptions. Adapt names to your project; keep the constraints.

-- One Stripe Customer per user (or per organization, if billing is per org).
create table billing_customers (
  user_id uuid primary key,
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);

-- Webhook dedupe: inserted in the same transaction as the event's effects.
create table stripe_events (
  id text primary key,                         -- evt_...
  type text not null,
  received_at timestamptz not null default now()
);

-- Local cache of subscription state, written only by the webhook sync and the reconcile job.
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

-- Spendable balance. The CHECK is the last line of defence against double spend.
create table credit_balances (
  user_id uuid primary key,
  balance integer not null default 0 check (balance >= 0)
);

-- Append-only ledger. `source` makes every grant, spend and revocation idempotent.
create table credit_ledger (
  id bigserial primary key,
  user_id uuid not null,
  delta integer not null,
  shortfall integer not null default 0 check (shortfall >= 0), -- credits a refund/dispute could not take back (already spent)
  reason text not null check (reason in ('purchase','allowance','spend','release','refund','dispute','dispute_won','adjustment')),
  source text not null unique,                 -- 'checkout:cs_..', 'invoice:in_..', 'spend:<request id>', 'refund:ch_..:<amount>', 'dispute:dp_..'
  stripe_payment_intent text,
  created_at timestamptz not null default now(),
  check (delta <> 0 or shortfall > 0)
);
create index credit_ledger_user_idx on credit_ledger (user_id, created_at desc);
create index credit_ledger_pi_idx on credit_ledger (stripe_payment_intent);
