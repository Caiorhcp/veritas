// A marca: sete módulos quadrados que montam um V. O do vértice, em vermelhão, é a regra que decide.
// Grade de 5 × 4 células (célula 7, passo 8): a mesma de brand/logo-mark.svg e da cena 3D.
export const MARK_BLOCKS: [number, number][] = [[0, 0], [4, 0], [0, 1], [4, 1], [1, 2], [3, 2], [2, 3]];
export const isPoint = ([c, r]: [number, number]) => c === 2 && r === 3;

export function Mark({ className = "", title, point = "var(--accent)" }: { className?: string; title?: string; point?: string }) {
  return (
    <svg viewBox="0 0 39 31" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {MARK_BLOCKS.map((b) => (
        <rect key={b.join()} x={b[0] * 8} y={b[1] * 8} width="7" height="7" fill={isPoint(b) ? point : "currentColor"} />
      ))}
    </svg>
  );
}

export function Wordmark({ className = "", pro = false }: { className?: string; pro?: boolean }) {
  return (
    <span className={`display inline-flex items-center gap-[0.45em] uppercase leading-none ${className}`}>
      <Mark className="h-[0.8em] w-auto" />
      <span className="translate-y-[0.03em]">Veritas</span>
      {pro && <ProBadge />}
    </span>
  );
}

/** O selo do Pro: bloco vermelhão, letra grafite. */
export function ProBadge({ className = "text-[0.62em]" }: { className?: string }) {
  return <span className={`display bg-signal px-[0.4em] py-[0.18em] leading-none text-on-signal uppercase ${className}`}>Pro</span>;
}
