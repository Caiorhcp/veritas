"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

export type DemoItem = { id: string; title: string; text: string; demo: ReactNode; demoMobile: ReactNode };

/**
 * As quatro demos numa seção presa: no desktop o texto rola à esquerda e o palco à direita fica parado,
 * trocando de demo conforme o texto que está no meio da tela. No celular, cada texto vem seguido da sua demo.
 */
export function DemoStage({ items }: { items: DemoItem[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of refs.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="mt-6 grid gap-x-16 lg:mt-4 lg:grid-cols-12">
      <div className="lg:col-span-5">
        {items.map((it, i) => (
          <article
            key={it.id}
            id={it.id}
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="flex flex-col justify-center py-10 lg:min-h-[85vh] lg:py-0"
          >
            <h3 className={`text-head transition-opacity duration-500 ${active === i ? "lg:opacity-100" : "lg:opacity-30"}`}>{it.title}</h3>
            <p className="mt-5 max-w-[44ch] text-lead">{it.text}</p>
            <div className="mt-8 lg:hidden">{it.demoMobile}</div>
          </article>
        ))}
      </div>
      <div className="hidden lg:col-span-7 lg:block">
        <div className="sticky top-[max(6rem,calc(50vh-17rem))]">
          {items.map((it, i) => (
            <div key={it.id} className={active === i ? "demo-in" : "hidden"}>
              {it.demo}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
