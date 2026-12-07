// Vitest contra um PostgreSQL descartável (nunca um compartilhado ou de produção).
// Run: DATABASE_URL_TEST=postgres://... npx vitest run credits.test.ts
// Coloque junto de credits.ts e schema.sql. PostgreSQL de verdade: este é o teste real de concorrência
// (os testes com PGlite enfileiram as conexões e só conferem a lógica).

import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spendCredits } from "./credits";

const db = new Pool({ connectionString: process.env.DATABASE_URL_TEST });

beforeAll(async () => {
  await db.query(
    "drop table if exists credit_ledger, credit_balances, subscriptions, stripe_events, billing_customers",
  );
  await db.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
});
afterAll(() => db.end());

async function userWith(balance: number) {
  const id = randomUUID();
  await db.query("insert into credit_balances (user_id, balance) values ($1, $2)", [id, balance]);
  return id;
}

describe("spendCredits", () => {
  it("lets exactly one of two concurrent spends take the last credit", async () => {
    const user = await userWith(1);
    const results = await Promise.all([
      spendCredits(db, user, 1, randomUUID()),
      spendCredits(db, user, 1, randomUUID()),
    ]);
    expect(results.filter((r) => r.ok).length).toBe(1);
    const { rows } = await db.query("select balance from credit_balances where user_id = $1", [user]);
    expect(rows[0].balance).toBe(0);
  });

  it("charges a retried request once", async () => {
    const user = await userWith(5);
    const requestId = randomUUID();
    await spendCredits(db, user, 2, requestId);
    const again = await spendCredits(db, user, 2, requestId);
    expect(again).toMatchObject({ ok: true, duplicate: true });
    const { rows } = await db.query("select balance from credit_balances where user_id = $1", [user]);
    expect(rows[0].balance).toBe(3);
  });

  it("refuses to go below zero", async () => {
    const user = await userWith(1);
    expect(await spendCredits(db, user, 2, randomUUID())).toEqual({ ok: false, reason: "insufficient" });
  });
});
