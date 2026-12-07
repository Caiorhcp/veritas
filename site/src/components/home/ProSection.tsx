import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/i18n/pt";
import { LINKS } from "@/lib/site";

/** Botão de instalação: leva às instruções do plugin no repositório. */
export function BuyButton({ d, tone = "bg-accent text-on-accent hover:bg-accent-hover" }: { d: Dictionary["pro"]; tone?: string }) {
  return (
    <a href={LINKS.pro} className={`group inline-flex min-h-12 items-center gap-2 px-6 font-semibold transition-[background-color,transform] active:scale-95 ${tone}`}>
      {d.buy}
      <ArrowUpRight size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/** Os nove módulos: lista em duas colunas, cada um com um bloco quadrado. */
export function ProModules({ d }: { d: Dictionary["pro"] }) {
  return (
    <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2">
      {d.modules.map((m) => (
        <li key={m.title} className="grid grid-cols-[0.75rem_1fr] gap-x-4">
          <span aria-hidden className="mt-2 size-3 bg-signal" />
          <div>
            <h3 className="text-lead">{m.title}</h3>
            <p className="mt-2 max-w-[52ch]">{m.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
