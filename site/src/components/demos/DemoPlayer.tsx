"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/pt";

export type DemoLabels = Pick<Dictionary["landing"]["demos"], "play" | "pause" | "replay">;

/**
 * Um "vídeo" em HTML: passos com duração, legenda por passo, toca sozinho quando aparece e repete.
 * Com movimento reduzido, abre parado no último quadro (o resultado) e só toca se a pessoa pedir.
 */
export function DemoPlayer({ title, captions, durations, labels, screenClass = "", children }: {
  title: string;
  captions: string[];
  durations: number[];
  labels: DemoLabels;
  screenClass?: string;
  children: (step: number) => ReactNode;
}) {
  const last = durations.length - 1;
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(last);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const auto = useRef(true);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) auto.current = false;
    else setStep(0);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (inView && auto.current) setPlaying(true);
    if (!inView) setPlaying(false);
  }, [inView]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (step < last) return setStep(step + 1);
      setStep(0);
      setRun((r) => r + 1);
    }, durations[step]);
    return () => window.clearTimeout(id);
  }, [playing, step, last, durations]);

  const toggle = () => {
    auto.current = !playing;
    setPlaying(!playing);
  };
  const replay = () => {
    auto.current = true;
    setStep(0);
    setRun((r) => r + 1);
    setPlaying(true);
  };

  return (
    <figure ref={root} aria-label={title} className="m-0">
      <div data-ui className={`relative overflow-hidden bg-paper font-mono text-small text-ink ${screenClass}`}>
        <div key={run} aria-hidden={playing ? true : undefined} className="h-full">
          {children(step)}
        </div>
      </div>
      <figcaption className="mt-3 flex items-start gap-3">
        <button type="button" onClick={toggle} aria-label={playing ? labels.pause : labels.play} className="grid size-11 shrink-0 place-items-center bg-ink text-ground transition-transform hover:-translate-y-0.5 active:scale-90">
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </button>
        <button type="button" onClick={replay} aria-label={labels.replay} className="grid size-11 shrink-0 place-items-center bg-surface transition-[background-color,transform] hover:bg-sunken active:scale-90">
          <RotateCcw size={16} aria-hidden />
        </button>
        <div className="min-w-0 flex-1 pt-0.5">
          <div aria-hidden className="flex gap-1">
            {durations.map((_, i) => (
              <span key={i} className={`h-1 flex-1 transition-colors duration-300 ${i <= step ? "bg-accent" : "bg-sunken"}`} />
            ))}
          </div>
          <p className="mt-2 text-small">{captions[step]}</p>
        </div>
      </figcaption>
    </figure>
  );
}

/** Linha que entra subindo, com atraso opcional em ms. */
export function In({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={`demo-in ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Texto digitado (uma linha). */
export function Typed({ text, ms = 1200, className = "" }: { text: string; ms?: number; className?: string }) {
  return (
    <span className={`type inline-block ${className}`} style={{ "--n": text.length, "--dur": `${ms}ms` } as CSSProperties}>
      {text}
    </span>
  );
}

/** Barra de janela: três quadrados e um título. */
export function WindowBar({ title, dark = false }: { title: string; dark?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-3 py-2 ${dark ? "bg-term-bar text-on-term-soft" : "bg-sunken text-soft"}`}>
      <span className="flex gap-1.5" aria-hidden>
        <span className="size-2.5 bg-current opacity-40" />
        <span className="size-2.5 bg-current opacity-40" />
        <span className="size-2.5 bg-current opacity-40" />
      </span>
      <span className="truncate">{title}</span>
    </div>
  );
}
