// src/server/billing/credits.ts
// Spending credits safely (invariant 7). PostgreSQL via `pg`; Prisma/Drizzle/Django
// equivalents are in references/entitlements-and-credits.md.

import type { Pool } from "pg";

export type SpendResult =
  | { ok: true; balance: number | null; duplicate: boolean }
  | { ok: false; reason: "insufficient" };

/**
 * Atomically spends `amount` credits. `requestId` must be stable across retries of the
 * same user action (job id, idempotency header): the second call is a no-op.
 */
export async function spendCredits(db: Pool, userId: string, amount: number, requestId: string): Promise<SpendResult> {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error("amount must be a positive integer");
  const tx = await db.connect();
  try {
    await tx.query("begin");
    const ins = await tx.query(
      `insert into credit_ledger (user_id, delta, reason, source) values ($1, $2, 'spend', $3)
       on conflict (source) do nothing`,
      [userId, -amount, `spend:${requestId}`],
    );
    if (ins.rowCount === 0) {
      await tx.query("rollback");
      return { ok: true, balance: null, duplicate: true };
    }
    // Check and decrement in one statement: concurrent spends serialize on the row lock.
    const upd = await tx.query(
      "update credit_balances set balance = balance - $2 where user_id = $1 and balance >= $2 returning balance",
      [userId, amount],
    );
    if (upd.rowCount === 0) {
      await tx.query("rollback");
      return { ok: false, reason: "insufficient" };
    }
    await tx.query("commit");
    return { ok: true, balance: upd.rows[0].balance, duplicate: false };
  } catch (err) {
    await tx.query("rollback").catch(() => {});
    throw err;
  } finally {
    tx.release();
  }
}

/** Gives back credits reserved by a job that failed for reasons that aren't the user's. */
export async function releaseCredits(db: Pool, userId: string, amount: number, jobId: string): Promise<boolean> {
  const tx = await db.connect();
  try {
    await tx.query("begin");
    const ins = await tx.query(
      `insert into credit_ledger (user_id, delta, reason, source) values ($1, $2, 'release', $3)
       on conflict (source) do nothing`,
      [userId, amount, `release:${jobId}`],
    );
    if (ins.rowCount === 1) {
      await tx.query("update credit_balances set balance = balance + $2 where user_id = $1", [userId, amount]);
    }
    await tx.query("commit");
    return ins.rowCount === 1;
  } catch (err) {
    await tx.query("rollback").catch(() => {});
    throw err;
  } finally {
    tx.release();
  }
}

export async function creditBalance(db: Pool, userId: string): Promise<number> {
  const r = await db.query("select balance from credit_balances where user_id = $1", [userId]);
  return r.rows[0]?.balance ?? 0;
}
