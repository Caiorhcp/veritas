"use client";

import type { Dictionary } from "@/i18n/pt";
import { DemoPlayer, type DemoLabels, In, Typed, WindowBar } from "./DemoPlayer";

const CMD = "npm create veritas@latest my-app -- --stack nextjs";
// [texto, destaque]: as três coisas que o Veritas escreve ficam em destaque
const TREE: [string, boolean][] = [
  ["my-app/", false],
  ["├─ .veritas/", true],
  ["│  ├─ INDEX.md", false],
  ["│  ├─ VERSION", false],
  ["│  ├─ principios/", false],
  ["│  └─ lgpd/", false],
  ["├─ src/app/", false],
  ["├─ AGENTS.md", true],
  ["└─ CLAUDE.md", true],
];

/** Demo 2: a CLI cria um projeto Next.js com as convenções dentro. */
export function CliDemo({ d, labels }: { d: Dictionary["landing"]["demos"]["cli"]; labels: DemoLabels }) {
  return (
    <DemoPlayer title={d.title} captions={d.captions} durations={[2300, 1300, 2500, 3400]} labels={labels} screenClass="h-[25rem] bg-term text-on-term">
      {(s) => (
        <>
          <WindowBar title="terminal · zsh" dark />
          <div className="space-y-2 p-4 leading-relaxed">
            <p className="break-all">
              <span className="text-signal">$ </span>
              <Typed text={CMD} ms={1700} />
            </p>
            {s >= 1 && <In className="text-on-term-soft">{d.installing}</In>}
            {s >= 2 && (
              <div>
                {TREE.map(([t, hot], i) => (
                  <In key={t} delay={i * 170} className={`whitespace-pre ${hot ? "text-signal" : "text-on-term-soft"}`}>
                    {t}
                  </In>
                ))}
              </div>
            )}
            {s >= 3 && (
              <In>
                <p>{d.done}</p>
                <p className="mt-1 whitespace-pre text-on-term-soft">{"  cd my-app\n  npm run dev"}</p>
                <p className="mt-1">
                  {d.live}
                  <span className="caret ml-1" aria-hidden />
                </p>
              </In>
            )}
          </div>
        </>
      )}
    </DemoPlayer>
  );
}
