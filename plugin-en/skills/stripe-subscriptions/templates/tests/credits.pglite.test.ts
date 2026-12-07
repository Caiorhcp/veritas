// Template from veritas-en:stripe-subscriptions. Place next to handle-event.ts, credits.ts and schema.sql (adjust imports). Needs: vitest, @electric-sql/pglite.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { spendCredits, releaseCredits } from "./credits";
import { pglitePool } from "./pglite-pool";
const db = pglitePool();
beforeAll(async () => {
  await db.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
});
const userWith = async (b: number) => {
  const id = randomUUID();
  await db.query("insert into credit_balances (user_id, balance) values ($1, $2)", [id, b]);
  return id;
};
const bal = async (u: string) =>
  (await db.query("select balance from credit_balances where user_id = $1", [u])).rows[0].balance;
describe("credits (pglite)", () => {
  it("two spends for the last credit: one wins", async () => {
    const u = await userWith(1);
    const r = await Promise.all([spendCredits(db, u, 1, randomUUID()), spendCredits(db, u, 1, randomUUID())]);
    expect(r.filter((x) => x.ok).length).toBe(1);
    expect(await bal(u)).toBe(0);
  });
  it("retry is charged once", async () => {
    const u = await userWith(5);
    const id = randomUUID();
    await spendCredits(db, u, 2, id);
    expect(await spendCredits(db, u, 2, id)).toMatchObject({ ok: true, duplicate: true });
    expect(await bal(u)).toBe(3);
  });
  it("insufficient", async () => {
    const u = await userWith(1);
    expect(await spendCredits(db, u, 2, randomUUID())).toEqual({ ok: false, reason: "insufficient" });
    expect(await bal(u)).toBe(1);
  });
  it("release is idempotent", async () => {
    const u = await userWith(0);
    await releaseCredits(db, u, 3, "j1");
    await releaseCredits(db, u, 3, "j1");
    expect(await bal(u)).toBe(3);
  });
  it("CHECK blocks negative balance", async () => {
    const u = await userWith(1);
    await expect(
      db.query("update credit_balances set balance = -1 where user_id = $1", [u]),
    ).rejects.toThrow();
  });
});
