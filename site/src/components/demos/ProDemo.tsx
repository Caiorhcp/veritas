"use client";

import { FileText, Folder } from "lucide-react";
import type { Dictionary } from "@/i18n/pt";
import { DemoPlayer, type DemoLabels, In, Typed } from "./DemoPlayer";

const PICK = 8; // Stripe, o último dos nove

/** Demo 3: o roteador do Veritas Pro acende um módulo só, dos nove. */
export function ProDemo({ d, modules, labels }: { d: Dictionary["landing"]["demos"]["pro"]; modules: string[]; labels: DemoLabels }) {
  return (
    <DemoPlayer title={d.title} captions={d.captions} durations={[1700, 1700, 2100, 3400]} labels={labels} screenClass="h-[25rem]">
      {(s) => (
        <div className="space-y-3 p-4 font-sans">
          <div className="w-fit max-w-full bg-ink px-3 py-2 text-ground">
            <Typed text={d.ask} ms={1000} />
          </div>
          {s >= 1 && (
            <In className="flex flex-wrap items-center gap-x-3 font-mono">
              <span className="bg-signal px-1.5 text-on-signal">{d.router}</span>
              <span className="text-soft">{d.route}</span>
            </In>
          )}
          {s >= 1 && (
            <div className="grid grid-cols-3 gap-1.5">
              {modules.map((m, i) => {
                const lit = s >= 2 && i === PICK;
                return (
                  <In key={m} delay={i * 50}>
                    <div className={`flex h-14 items-end p-2 text-[0.75rem] leading-tight transition-[background-color,color,opacity] duration-500 sm:text-small ${lit ? "bg-signal text-on-signal" : "bg-surface"} ${s >= 2 && !lit ? "opacity-35" : ""}`}>
                      <span className="line-clamp-2">{m}</span>
                    </div>
                  </In>
                );
              })}
            </div>
          )}
          {s >= 3 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-1 font-mono">
              {[["GUIDE.md", FileText], ["references/", Folder], ["templates/", Folder]].map(([n, Icon], i) => {
                const I = Icon as typeof Folder;
                return (
                  <In key={n as string} delay={i * 260} className="flex items-center gap-1.5">
                    <I size={14} aria-hidden className="text-accent" />
                    {n as string}
                  </In>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </DemoPlayer>
  );
}
