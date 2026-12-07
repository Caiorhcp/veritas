// Modelo da veritas:stripe-assinaturas. Coloque junto de handle-event.ts, credits.ts e schema.sql (ajuste os imports). Precisa de: vitest, @electric-sql/pglite.
// Adaptador só para teste: expõe o PGlite (Postgres em processo) pelo pedaço do pg.Pool que credits.ts usa.
// Uma conexão só: "clientes" simultâneos fazem fila num mutex (testa a lógica, não a concorrência).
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
