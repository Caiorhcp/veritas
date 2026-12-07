// Design tokens. Components read roles (background, primary...), never raw hex values.
// 60-30-10: background/surface ~60% of the screen, text/border/muted ~30%, primary ~10%.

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

// 4-point grid.
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

// Sizes in points; the OS font scale multiplies them (capped per variant in AppText).
export const type = {
  caption: { fontSize: 12, lineHeight: 16 },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  display: { fontSize: 30, lineHeight: 36, fontWeight: "700" },
} as const;

// Android uses elevation, iOS uses shadow*; keep both in one token.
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

// Minimum touch target: 44pt (Apple HIG) and 48dp (Material). 48 satisfies both.
export const minTouch = 48;

export const colors: Record<ColorScheme, Colors> = palette;
