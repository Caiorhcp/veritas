import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { type ErrorBoundaryProps, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppText } from "@/components/atoms/AppText";
import { Button } from "@/components/atoms/Button";
import { Screen } from "@/components/templates/Screen";
import { restoreSession } from "@/features/auth/api";
import { reportError } from "@/services/error-reporting";
import { persister, persistMaxAge, queryClient } from "@/services/query-client";
import { useSession } from "@/stores/session";

export default function RootLayout() {
  const status = useSession((s) => s.status);

  useEffect(() => {
    restoreSession();
  }, []);

  if (status === "restoring") return null; // enquanto isso a splash nativa continua na tela

  return (
    <SafeAreaProvider>
      <PersistQueryClientProvider client={queryClient} persistOptions={{ persister, maxAge: persistMaxAge }}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={status === "signedIn"}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          <Stack.Protected guard={status === "signedOut"}>
            <Stack.Screen name="sign-in" />
          </Stack.Protected>
        </Stack>
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}

// O Expo Router renderiza isto quando uma rota lança erro no render.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => reportError(error, { where: "route" }), [error]);
  return (
    <Screen>
      <AppText variant="title" accessibilityRole="header">
        Something went wrong
      </AppText>
      <Button label="Try again" onPress={retry} />
    </Screen>
  );
}
