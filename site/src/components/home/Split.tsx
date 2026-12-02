import Link from "next/link";
import { ProBadge } from "@/components/Logo";
import type { Dictionary } from "@/i18n/pt";
import { BuyButton } from "./ProSection";
import { Reveal } from "@/components/Reveal";

export type SkillLink = { name: string; href: string };

/** Grátis e Pro lado a lado: o grátis no fundo da página, o Pro num campo cheio. */
export function Split({ d, pro, skills }: { d: Dictionary["landing"]["split"]; pro: Dictionary["pro"]; skills: SkillLink[] }) {
  return (
    <section aria-labelledby="gratis-e-pro" className="mx-auto max-w-[90rem] px-4 pb-32 sm:px-8 lg:pb-48">
      <h2 id="gratis-e-pro" className="max-w-[22ch] text-head">{d.heading}</h2>
      <div className="mt-12 grid gap-4 lg:grid-cols-2">
        <Reveal className="bg-surface p-6 sm:p-10">
          <div className="flex flex-wrap items-baseline gap-x-4">
            <h3 className="display text-head">{d.freeTitle}</h3>
            <span className="font-semibold text-accent">{d.freeTag}</span>
          </div>
          <p className="mt-4 max-w-[52ch]">{d.freeText}</p>
          <dl className="mt-8 space-y-5">
            {d.tools.map((t) => (
              <div key={t.name}>
                <dt className="font-semibold">{t.name}</dt>
                <dd className="mt-0.5 text-soft">{t.text}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="mt-10 font-semibold">{d.freeSkills}</p>
            <ul className="notch-bullet mt-3 grid grid-cols-1 gap-y-1 sm:grid-cols-2">
              {skills.map((s) => (
                <li key={s.name}>
                  <Link href={s.href} className="tap font-mono text-small underline-offset-4 hover:text-accent hover:underline">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal className="bg-field p-6 text-on-field sm:p-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h3 className="display flex items-center gap-3 text-head">
              {d.proTitle.replace(" Pro", "")}
              <ProBadge className="text-[0.6em]" />
            </h3>
            <span className="font-semibold">{d.proTag}</span>
          </div>
          <p className="mt-4 max-w-[52ch]">{d.proText}</p>
          <ul className="mt-8 grid gap-x-6 sm:grid-cols-2">
            {d.modules.map((m) => (
              <li key={m} className="flex items-baseline gap-3 py-2 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--on-field)_14%,transparent)]">
                <span aria-hidden className="size-2 shrink-0 translate-y-[-0.1em] bg-signal" />
                {m}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <BuyButton d={pro} tone="bg-on-field text-field hover:bg-signal hover:text-on-signal" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
