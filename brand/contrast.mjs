// node brand/contrast.mjs — WCAG 2.2 contrast of every text/UI pair in tokens.json, both themes
import { readFileSync } from "node:fs";
const t = JSON.parse(readFileSync(new URL("./tokens.json", import.meta.url)));
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const PAIRS = [["ink", "ground"], ["ink", "surface"], ["ink", "sunken"], ["soft", "ground"], ["soft", "surface"], ["soft", "sunken"], ["accent", "ground"], ["accent", "surface"], ["on-accent", "accent"], ["on-field", "field"], ["on-field-soft", "field"], ["accent", "field"], ["on-signal", "signal"], ["on-term", "term"], ["on-term-soft", "term"], ["signal", "term"]];
for (const theme of ["dark", "light"]) {
  console.log(`| ${theme} | fg | bg | ratio | AA text |`);
  for (const [f, b] of PAIRS) { const c = t.color[theme], r = ratio(c[f], c[b]); console.log(`| | ${f} ${c[f]} | ${b} ${c[b]} | ${r.toFixed(2)}:1 | ${r >= 4.5 ? "pass" : r >= 3 ? "large/UI only" : "fail"} |`); }
}
