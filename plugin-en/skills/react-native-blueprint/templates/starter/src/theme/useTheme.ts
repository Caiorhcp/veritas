import { useColorScheme } from "react-native";

import { colors, elevation, radius, space, type } from "./tokens";

// Follows the OS setting (app.config.ts sets userInterfaceStyle: "automatic").
// shortcut: no in-app light/dark override; add a Zustand preference that wins over the OS when asked.
export function useTheme() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  return { scheme, colors: colors[scheme], space, radius, type, elevation } as const;
}
