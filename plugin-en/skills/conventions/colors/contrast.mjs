// WCAG 2.2 contrast ratio between pairs of hex colours. No dependencies.
//   node contrast.mjs "#16212B" "#F4F6F8" ["#A63D0E" "#E4EAF0" ...]
// Formula: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ("contrast ratio" and "relative luminance" definitions)

const channel = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export function luminance(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`invalid colour: ${hex} (use #rgb or #rrggbb)`);
  const [r, g, b] = [0, 2, 4].map((i) => channel(parseInt(full.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

// Self-test: black/white is 21:1 and #777 on white falls below 4.5 (4.48).
console.assert(Math.abs(ratio('#000', '#fff') - 21) < 1e-9, 'black/white should be 21');
console.assert(ratio('#777777', '#ffffff') < 4.5, '#777 on white should fail normal text');

const args = process.argv.slice(2);
if (args.length % 2) {
  console.error('pass the colours in pairs: foreground background [foreground background ...]');
  process.exit(1);
}
for (let i = 0; i < args.length; i += 2) {
  const r = ratio(args[i], args[i + 1]);
  // No rounding up: 4.499 does not pass at 4.5 (the W3C's own note).
  const v = (min) => (r >= min ? 'passes' : 'FAILS');
  console.log(`${args[i]} on ${args[i + 1]}: ${r.toFixed(2)}:1 | text ${v(4.5)} | large text and UI ${v(3)}`);
}
