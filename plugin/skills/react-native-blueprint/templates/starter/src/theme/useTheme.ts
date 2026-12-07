import { useColorScheme } from "react-native";

import { colors, elevation, radius, space, type } from "./tokens";

// Segue a configuração do sistema (app.config.ts define userInterfaceStyle: "automatic").
// atalho: sem escolha claro/escuro dentro do app; quando pedirem, crie uma preferência no Zustand que vence o sistema.
export function useTheme() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  return { scheme, colors: colors[scheme], space, radius, type, elevation } as const;
}
