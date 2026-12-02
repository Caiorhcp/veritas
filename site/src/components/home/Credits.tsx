import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/i18n/pt";
import { LINKS } from "@/lib/site";
import { Reveal } from "@/components/Reveal";

/** Ponytail e Graphify: o que cada um faz e de quem é o crédito. Mais a inspiração, o Prumo. */
export function Credits({ d, home, footer }: { d: Dictionary["landing"]["credits"]; home: Dictionary["home"]; footer: Dictionary["footer"] }) {
  const items = [
    { name: "Ponytail", by: "Dietrich Gebert · MIT", lead: home.ponytail.lead, credit: home.ponytail.credit, cta: home.ponytail.cta, href: LINKS.ponytail },
    { name: "Graphify", by: "Graphify Labs · Apache-2.0", lead: home.graphify.lead, credit: home.graphify.credit, cta: home.graphify.cta, href: LINKS.graphify },
  ];
  return (
    <section aria-labelledby="creditos" className="mx-auto max-w-[90rem] px-4 pt-32 pb-24 sm:px-8 lg:pt-48 lg:pb-32">
      <h2 id="creditos" className="max-w-[24ch] text-head">{d.heading}</h2>
      <Reveal className="mt-14 grid gap-16 md:grid-cols-2">
        {items.map((it) => (
          <article key={it.name}>
            <h3 className="display text-[clamp(2.5rem,1rem+5vw,5rem)] leading-none">{it.name}</h3>
            <p className="mt-3 font-semibold text-accent">{it.by}</p>
            <p className="mt-6 max-w-[54ch]">{it.lead}</p>
            <p className="mt-4 max-w-[54ch] text-small text-soft">{it.credit}</p>
            <a href={it.href} className="group tap mt-6 inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline">
              {it.cta}
              <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </article>
        ))}
      </Reveal>
      <p className="mt-16 text-small text-soft">
        <a href={LINKS.prumo} className="underline underline-offset-4 hover:text-ink">{footer.inspired}</a>
      </p>
    </section>
  );
}
