import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Command } from "@/components/Command";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/pt";
import { HeroScene } from "./HeroScene";

/** Primeira tela: o que é, em letra grande, e como instalar. O título não espera o WebGL. */
export function Hero({ lang, d }: { lang: Locale; d: Dictionary }) {
  const l = d.landing;
  return (
    <section className="mx-auto grid max-w-[90rem] items-center gap-x-10 gap-y-6 px-4 pt-6 pb-24 sm:px-8 lg:grid-cols-12 lg:pt-14 lg:pb-36">
      <div className="lg:col-span-7">
        <h1 className="text-display">{l.title}</h1>
        <p className="mt-6 max-w-[52ch] text-lead">{l.lead}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/${lang}/comecar`} className="group inline-flex min-h-12 items-center gap-2 bg-accent px-6 font-semibold text-on-accent transition-[background-color,transform] hover:bg-accent-hover active:scale-95">
            {l.primary}
            <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href={`/${lang}/pro`} className="group inline-flex min-h-12 items-center gap-3 bg-surface px-6 font-semibold transition-[background-color,transform] hover:bg-sunken active:scale-95">
            <span aria-hidden className="size-2.5 bg-signal transition-transform group-hover:rotate-45" />
            {l.pro}
          </Link>
        </div>
        <p className="mt-10 text-small text-soft">{l.installLabel}</p>
        <div className="mt-2 max-w-xl space-y-1">
          <Command cmd="/plugin marketplace add Caiorhcp/veritas" copy={d.copy} />
          <Command cmd="/plugin install veritas@veritas" copy={d.copy} />
        </div>
      </div>
      <div className="order-first mx-auto w-full max-w-[18rem] sm:max-w-md lg:order-none lg:col-span-5 lg:max-w-none">
        <HeroScene alt={l.sceneAlt} />
      </div>
    </section>
  );
}
