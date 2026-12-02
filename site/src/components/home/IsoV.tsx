import { isPoint, MARK_BLOCKS } from "@/components/Logo";

// Imagem parada da cena 3D: os sete cubos em perspectiva oblíqua (frente, topo e lado direito).
// É o que aparece no servidor, sem WebGL e com movimento reduzido; a cena 3D entra por cima dela.
const S = 7; // aresta
const P = 8; // passo da grade
const D = 3.4; // profundidade projetada
const ORDER = [...MARK_BLOCKS].sort((a, b) => b[1] - a[1] || a[0] - b[0]);

export function IsoV({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-2 -6 46 40" className={className} aria-hidden>
      {ORDER.map((b) => {
        const x = b[0] * P;
        const y = b[1] * P;
        const base = isPoint(b) ? "var(--signal)" : "var(--block)";
        return (
          <g key={b.join()}>
            <path d={`M${x} ${y}l${D} ${-D}h${S}l${-D} ${D}z`} style={{ fill: `color-mix(in srgb, ${base} 78%, var(--ground))` }} />
            <path d={`M${x + S} ${y}l${D} ${-D}v${S}l${-D} ${D}z`} style={{ fill: `color-mix(in srgb, ${base} 55%, var(--ground))` }} />
            <rect x={x} y={y} width={S} height={S} style={{ fill: base }} />
          </g>
        );
      })}
    </svg>
  );
}
