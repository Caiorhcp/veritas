import { Mark } from "@/components/Logo";
import type { Dictionary } from "@/i18n/pt";
import { Reveal } from "@/components/Reveal";

// Cada passo mostra quantos módulos já estão montados: um, três, o V inteiro. A ordem vem da forma, sem número.
const BUILD = ["M0 24h7v7H0z", "M0 24h7v7H0zM8 16h7v7H8zM16 24h7v7h-7z"];

/** Como funciona: três passos numa faixa, com uma barra que cresce com a rolagem. */
export function How({ d }: { d: Dictionary["landing"]["how"] }) {
  return (
    <section aria-labelledby="como-funciona" className="bg-surface">
      <div className="mx-auto max-w-[90rem] px-4 py-24 sm:px-8 lg:py-36">
        <h2 id="como-funciona" className="max-w-[24ch] text-head">{d.heading}</h2>
        <div aria-hidden className="scroll-grow mt-12 h-1.5 bg-accent" />
        <Reveal className="mt-10 grid gap-12 md:grid-cols-3">
          {d.steps.map((s, i) => (
            <div key={s.title}>
              <div className="h-10 text-ink">
                {i < 2 ? (
                  <svg viewBox="0 0 39 31" aria-hidden className="h-full w-auto">
                    <path d={BUILD[i]} fill="currentColor" />
                  </svg>
                ) : (
                  <Mark className="h-full w-auto" />
                )}
              </div>
              <h3 className="mt-6 text-lead">{s.title}</h3>
              <p className="mt-3 max-w-[40ch]">{s.text}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
