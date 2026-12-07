import { env } from "@/env";
import { useSession } from "@/stores/session";

import { createApiClient } from "./api-client";
import { queryClient } from "./query-client";
import { tokenStorage } from "./token-storage";

export const api = createApiClient({
  baseUrl: env.EXPO_PUBLIC_API_URL,
  storage: tokenStorage,
  onSessionEnd: () => {
    queryClient.clear(); // one user's cache must never be shown to the next
    useSession.getState().setStatus("signedOut");
  },
});
