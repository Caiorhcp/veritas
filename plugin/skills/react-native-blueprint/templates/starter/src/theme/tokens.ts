// Tokens de design. Componentes leem papéis (background, primary...), nunca hex cru.
// 60-30-10: background/surface ~60% da tela, text/border/muted ~30%, primary ~10%.

const palette = {
  light: {
    background: "#FFFFFF",
    surface: "#F4F5F7",
    text: "#14161A",
    textMuted: "#565C66",
    border: "#D5D8DE",
    primary: "#2F5BD3",
    onPrimary: "#FFFFFF",
    danger: "#B3261E",
  },
  dark: {
    background: "#0F1115",
    surface: "#1A1D23",
    text: "#F2F3F5",
    textMuted: "#A9AFB9",
    border: "#343943",
    primary: "#8FA8F0",
    onPrimary: "#0F1115",
    danger: "#F2B8B5",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type Colors = { [K in keyof (typeof palette)["light"]]: string };

// Grade de 4 pontos.
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

// Tamanhos em pontos; a escala de fonte do sistema multiplica (com teto por variante no AppText).
export const type = {
  caption: { fontSize: 12, lineHeight: 16 },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  display: { fontSize: 30, lineHeight: 36, fontWeight: "700" },
} as const;

// Android usa elevation, iOS usa shadow*; os dois ficam num token só.
export const elevation = {
  none: {},
  raised: {
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
} as const;

// Alvo de toque mínimo: 44pt (Apple HIG) e 48dp (Material). 48 atende os dois.
export const minTouch = 48;

export const colors: Record<ColorScheme, Colors> = palette;
