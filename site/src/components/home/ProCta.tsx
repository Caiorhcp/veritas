import { Mark } from "@/components/Logo";
import type { Dictionary } from "@/i18n/pt";
import { BuyButton } from "./ProSection";

/** Fecho da home: campo vermelhão, os módulos e o link de instalação. */
export function ProCta({ d, pro }: { d: Dictionary["landing"]["cta"]; pro: Dictionary["pro"] }) {
  return (
    <section aria-labelledby="comprar-pro" className="bg-signal text-on-signal">
      <div className="mx-auto grid max-w-[90rem] items-center gap-12 px-4 py-24 sm:px-8 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-8">
          <h2 id="comprar-pro" className="text-[clamp(2.25rem,1rem+4.6vw,5.25rem)] leading-[0.98]">{d.heading}</h2>
          <p className="mt-6 max-w-[56ch] text-lead">{d.text}</p>
          <div className="mt-10">
            <BuyButton d={pro} tone="bg-on-signal text-signal hover:bg-term" />
          </div>
        </div>
        <Mark className="hidden w-full max-w-sm justify-self-end lg:col-span-4 lg:block" point="var(--on-term)" />
      </div>
    </section>
  );
}
