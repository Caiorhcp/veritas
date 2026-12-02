"use client";

import { Files, Search } from "lucide-react";
import { Mark } from "@/components/Logo";
import type { Dictionary } from "@/i18n/pt";
import { DemoPlayer, type DemoLabels, In, Typed, WindowBar } from "./DemoPlayer";

const FILES: [string, string][] = [
  [".cursor/rules/veritas-index.mdc", "Cursor"],
  [".github/copilot-instructions.md", "Copilot"],
  [".windsurf/rules/veritas-index.md", "Windsurf"],
  ["CLAUDE.md", "Claude Code"],
  ["AGENTS.md", "Codex"],
  ["GEMINI.md", "Gemini CLI"],
];

/** Demo 4: a extensão escreve as regras no formato de cada assistente. */
export function EditorDemo({ d, labels }: { d: Dictionary["landing"]["demos"]["editor"]; labels: DemoLabels }) {
  return (
    <DemoPlayer title={d.title} captions={d.captions} durations={[1700, 2200, 2800, 3000]} labels={labels} screenClass="h-[25rem]">
      {(s) => (
        <div className="flex h-full flex-col">
          <WindowBar title="my-app · Visual Studio Code" />
          <div className="flex min-h-0 flex-1">
            <div aria-hidden className="flex w-10 shrink-0 flex-col items-center gap-4 bg-sunken py-3 text-soft">
              <Files size={18} />
              <Search size={18} />
              <span className="grid size-7 place-items-center bg-ink text-ground">
                <Mark className="w-4" point="var(--signal)" />
              </span>
            </div>
            <div className="hidden w-44 shrink-0 bg-surface p-3 sm:block">
              <p className="font-semibold">VERITAS</p>
              <p className="mt-2 text-soft">{d.panel}</p>
              <ul className="mt-1 space-y-0.5">
                {["principios", "lgpd", "projeto-existente"].map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
            <div className="relative min-w-0 flex-1 p-3">
              {s >= 1 && (
                <In className="bg-ink p-2 text-ground shadow-lg">
                  <span className="text-signal">&gt; </span>
                  <Typed text={d.command} ms={1300} />
                </In>
              )}
              {s >= 2 && (
                <ul className="mt-3 space-y-1">
                  {FILES.map(([f, who], i) => (
                    <In key={f} delay={i * 220} className="flex items-baseline justify-between gap-3">
                      <span className="truncate">{f}</span>
                      <span className="shrink-0 font-sans text-soft">{who}</span>
                    </In>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="flex h-7 items-center justify-end bg-sunken px-3 text-soft">
            {s >= 3 && <In className="bg-accent px-2 text-on-accent">{d.status}</In>}
          </div>
        </div>
      )}
    </DemoPlayer>
  );
}
