import { type Theme, useThemeStore } from "@/store/theme";

const next: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  return (
    <button
      type="button"
      onClick={() => setTheme(next[theme])}
      className="min-h-11 rounded-control px-3 text-sm text-muted hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
    >
      Theme: {theme}
    </button>
  );
}
