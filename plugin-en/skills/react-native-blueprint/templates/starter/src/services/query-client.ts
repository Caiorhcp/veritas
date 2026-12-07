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
      gcTime: DAY, // must be >= persister maxAge or persisted entries are dropped
      // 4xx will not fix itself; retry only network and 5xx failures.
      retry: (count, e) => count < 3 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
    },
  },
});

// Cached data survives restarts, so the last list shows instantly and offline.
export const persister = createAsyncStoragePersister({ storage: AsyncStorage });
export const persistMaxAge = DAY;

// Refetch stale queries when the app returns to the foreground (React Native has no window focus).
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (s) => focusManager.setFocused(s === "active"));
}

function report(e: unknown) {
  if (e instanceof ApiError && e.status > 0 && e.status < 500) return; // expected, shown in the UI
  reportError(e);
}
