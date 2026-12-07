// Template from veritas-en:stripe-subscriptions. Place next to handle-event.ts, credits.ts and schema.sql (adjust imports). Needs: vitest, @electric-sql/pglite.
// Test-only adapter: exposes PGlite (in-process Postgres) through the subset of pg.Pool used by credits.ts.
// One connection, so concurrent "clients" are serialized by a mutex (logic test, not a concurrency test).
import { PGlite } from "@electric-sql/pglite";
export function pglitePool() {
  const pg = new PGlite();
  let chain: Promise<void> = Promise.resolve();
  const run = async (sql: string, params?: unknown[]) => {
    if (!params || params.length === 0) {
      const r = await pg.exec(sql);
      const last = r[r.length - 1];
      return { rows: last?.rows ?? [], rowCount: last?.affectedRows ?? last?.rows.length ?? 0 };
    }
    const r = await pg.query(sql, params as any[]);
    return { rows: r.rows as any[], rowCount: r.affectedRows ?? r.rows.length };
  };
  return {
    query: run,
    async connect() {
      let release!: () => void;
      const prev = chain;
      chain = new Promise<void>((r) => (release = r));
      await prev;
      return { query: run, release };
    },
    end: () => pg.close(),
  } as any;
}
