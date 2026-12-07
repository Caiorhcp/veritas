import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { focusManager, MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

import { ApiError } from "./api-client";
import { reportError } from "./error-reporting";

const DAY = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (e) => report(e) }),
  mutationCache: new MutationCache({ onError: (e) => report(e) }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: DAY, // precisa ser >= maxAge do persister, senão as entradas persistidas são descartadas
      // 4xx não se resolve sozinho; só repete falha de rede e 5xx.
      retry: (count, e) => count < 3 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
    },
  },
});

// O cache sobrevive a reinícios: a última lista aparece na hora e offline.
export const persister = createAsyncStoragePersister({ storage: AsyncStorage });
export const persistMaxAge = DAY;

// Rebusca queries velhas quando o app volta ao primeiro plano (React Native não tem foco de janela).
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (s) => focusManager.setFocused(s === "active"));
}

function report(e: unknown) {
  if (e instanceof ApiError && e.status > 0 && e.status < 500) return; // esperado, aparece na interface
  reportError(e);
}
