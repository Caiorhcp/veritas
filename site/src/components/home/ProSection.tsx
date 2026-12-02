import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/pt";
import { LINKS } from "@/lib/site";
import { Reveal, RevealItem } from "../Reveal";

export const PRO_TINTS = ["var(--sky)", "var(--lilac)", "var(--mint)", "var(--peach)", "var(--rose)", "var(--sky)"];

/** Botão de compra: sai para a página do Veritas Pro na Agensi. */
export function BuyButton({ d }: { d: Dictionary["pro"] }) {
  return (
    <a
      href={LINKS.pro}
      className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-semibold text-on-accent transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-accent-hover active:scale-[0.97]"
    >
      {d.buy}
      <ArrowUpRight size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/** Os módulos do Pro, um cartão por módulo. */
export function ProModules({ d }: { d: Dictionary["pro"] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {d.modules.map((m, i) => (
        <RevealItem key={m.title}>
          <article style={{ "--tint": PRO_TINTS[i] } as React.CSSProperties} className="tinted h-full rounded-2xl p-6">
            <h3 className="tint-text text-lead font-semibold">{m.title}</h3>
            <p className="mt-3 text-soft">{m.text}</p>
          </article>
        </RevealItem>
      ))}
    </div>
  );
}

/** Seção da página inicial que apresenta o Veritas Pro. */
export function ProSection({ lang, d }: { lang: Locale; d: Dictionary["pro"] }) {
  return (
    <section id="pro" aria-labelledby="pro-titulo" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <RevealItem className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 id="pro-titulo" className="text-head">
              {d.homeHeading}
            </h2>
            <p className="mt-5 text-lead text-soft">{d.homeLead}</p>
            <p className="mt-3 text-small text-soft">{d.worksWith}</p>
          </div>
          <p className="text-head font-bold">
            {d.price} <span className="text-small font-medium text-soft">{d.priceNote}</span>
          </p>
        </RevealItem>
        <div className="mt-14">
          <ProModules d={d} />
        </div>
        <RevealItem className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <BuyButton d={d} />
          <Link href={`/${lang}/pro`} className="tap group inline-flex items-center gap-1 font-medium text-accent underline-offset-4 hover:underline">
            {d.more}
            <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
        </RevealItem>
      </Reveal>
    </section>
  );
}
