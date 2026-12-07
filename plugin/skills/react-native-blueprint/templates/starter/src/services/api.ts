import { env } from "@/env";
import { useSession } from "@/stores/session";

import { createApiClient } from "./api-client";
import { queryClient } from "./query-client";
import { tokenStorage } from "./token-storage";

export const api = createApiClient({
  baseUrl: env.EXPO_PUBLIC_API_URL,
  storage: tokenStorage,
  onSessionEnd: () => {
    queryClient.clear(); // o cache de um usuário nunca pode aparecer para o próximo
    useSession.getState().setStatus("signedOut");
  },
});
