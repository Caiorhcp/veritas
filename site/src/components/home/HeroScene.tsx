"use client";

import { useEffect, useRef, useState } from "react";
import { IsoV } from "./IsoV";

/** A cena 3D do topo. O desenho parado vem do servidor; o three.js só carrega depois, ocioso, com WebGL e sem movimento reduzido. */
export function HeroScene({ alt }: { alt: string }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") ?? probe.getContext("webgl"))) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const load = () =>
      import("./v-scene").then((m) => {
        if (cancelled || !canvas.current || !host.current) return;
        stop = m.mountScene(canvas.current, host.current, () => setLive(true));
      });
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const id = idle(() => void load());
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(id as number);
      stop?.();
    };
  }, []);

  return (
    <div ref={host} role="img" aria-label={alt} className="relative aspect-[5/4] w-full cursor-crosshair touch-pan-y select-none">
      <IsoV className={`absolute inset-[10%] size-[80%] transition-opacity duration-700 ${live ? "opacity-0" : "opacity-100"}`} />
      <canvas ref={canvas} aria-hidden className={`absolute inset-0 size-full transition-opacity duration-700 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
