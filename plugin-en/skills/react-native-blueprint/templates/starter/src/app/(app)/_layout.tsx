import { Stack } from "expo-router";

import { useTheme } from "@/theme/useTheme";

export default function AppLayout() {
  const t = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: t.colors.background },
        headerTintColor: t.colors.text,
      }}
    />
  );
}
