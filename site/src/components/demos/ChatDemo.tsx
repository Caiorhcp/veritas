"use client";

import { Check } from "lucide-react";
import type { Dictionary } from "@/i18n/pt";
import { DemoPlayer, type DemoLabels, In, Typed, WindowBar } from "./DemoPlayer";

const CODE: [string, string][] = [
  ["c", "// app/projects/page.tsx"],
  ["k", "export default async function Projects({ searchParams }) {"],
  ["", "  const { status } = await searchParams;"],
  ["", "  const projects = await listProjects({ status });"],
  ["", "  return <ProjectList items={projects} filter={status} />;"],
  ["", "}"],
];

/** Demo 1: o agente lê as skills antes de escrever a página. */
export function ChatDemo({ d, labels }: { d: Dictionary["landing"]["demos"]["chat"]; labels: DemoLabels }) {
  return (
    <DemoPlayer title={d.title} captions={d.captions} durations={[1900, 1700, 2300, 3200]} labels={labels} screenClass="h-[25rem]">
      {(s) => (
        <>
          <WindowBar title="agent · my-app" />
          <div className="space-y-3 p-4">
            <div className="ml-auto w-fit max-w-[90%] bg-ink px-3 py-2 font-sans text-body text-ground">
              <Typed text={d.ask} ms={1100} />
            </div>
            {s >= 1 && (
              <div className="space-y-1">
                {["veritas:principios", "veritas:mapa-do-codigo"].map((k, i) => (
                  <In key={k} delay={i * 350} className="flex items-center gap-2 text-soft">
                    <span aria-hidden className="size-2 bg-accent" />
                    {d.reading} <span className="text-ink">{k}</span>
                  </In>
                ))}
              </div>
            )}
            {s >= 2 && (
              <pre className="overflow-hidden bg-surface p-3 leading-relaxed">
                {CODE.map(([t, line], i) => (
                  <In key={i} delay={i * 160} className={t === "c" ? "text-soft" : t === "k" ? "text-accent" : ""}>
                    <code className="block truncate">{line}</code>
                  </In>
                ))}
              </pre>
            )}
            {s >= 3 && (
              <div className="font-sans">
                <In className="text-soft">{d.wrote}</In>
                <ul className="mt-1.5 space-y-1">
                  {d.checks.map((c, i) => (
                    <In key={c} delay={150 + i * 260} className="flex items-center gap-2">
                      <Check size={15} aria-hidden className="shrink-0 text-accent" />
                      {c}
                    </In>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </DemoPlayer>
  );
}
