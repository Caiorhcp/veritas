import type { ReactNode } from "react";

/** Uma demo animada numa página interna: texto curto à esquerda, o "vídeo" à direita. */
export function PageDemo({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mx-auto grid max-w-[90rem] gap-x-16 gap-y-8 px-4 pb-24 sm:px-8 lg:grid-cols-12 lg:pb-32">
      <div className="lg:col-span-4 lg:pt-4">
        <h2 className="text-lead">{title}</h2>
        <p className="mt-3 max-w-[44ch] text-soft">{text}</p>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}
