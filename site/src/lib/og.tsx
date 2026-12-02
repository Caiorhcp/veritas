import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { isPoint, MARK_BLOCKS } from "@/components/Logo";

export const OG_SIZE = { width: 1200, height: 630 };

// Instâncias estáticas do Archivo (o Satori não lê fonte variável), recortadas para latim
const font = (file: string) => readFile(join(process.cwd(), "src/lib/fonts", file));

/** Imagem de compartilhamento: grafite, os sete módulos e o título em Archivo expandido. */
export async function ogImage(title: string, kicker: string, footer = "github.com/Caiorhcp/veritas") {
  const [display, text] = await Promise.all([font("archivo-expanded-800.ttf"), font("archivo-500.ttf")]);
  const k = 2.2;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0e100f", color: "#efeee8", padding: "64px 80px", fontFamily: "Archivo" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", position: "relative", width: 39 * k, height: 31 * k }}>
            {MARK_BLOCKS.map((b) => (
              <div key={b.join()} style={{ position: "absolute", left: b[0] * 8 * k, top: b[1] * 8 * k, width: 7 * k, height: 7 * k, background: isPoint(b) ? "#ff5c26" : "#efeee8" }} />
            ))}
          </div>
          <span style={{ fontFamily: "ArchivoX", fontSize: 40, letterSpacing: 1 }}>VERITAS</span>
          <span style={{ fontSize: 26, color: "#a7aba3", marginLeft: 12 }}>{kicker.replace(/^veritas · /i, "")}</span>
        </div>
        <div style={{ display: "flex", fontFamily: "ArchivoX", fontSize: title.length > 90 ? 48 : title.length > 40 ? 60 : 88, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1040 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: "#a7aba3" }}>
          <span>{footer}</span>
          <div style={{ display: "flex", width: 28, height: 28, background: "#ff5c26" }} />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "ArchivoX", data: display, weight: 800 }, { name: "Archivo", data: text, weight: 500 }] },
  );
}
