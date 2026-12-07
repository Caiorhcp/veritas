import { useMutation } from "@tanstack/react-query";

import { api } from "@/services/api";
import { tokensSchema } from "@/services/api-client";
import { queryClient } from "@/services/query-client";
import { useSession } from "@/stores/session";

import type { SignInValues } from "./schema";

export function useSignIn() {
  return useMutation({
    mutationFn: async (values: SignInValues) => {
      const tokens = await api.request("/auth/sign-in", tokensSchema, { method: "POST", body: values });
      await api.setSession(tokens);
    },
    onSuccess: () => useSession.getState().setStatus("signedIn"),
  });
}

export async function signOut() {
  await api.signOut();
  queryClient.clear();
  useSession.getState().setStatus("signedOut");
}

// Runs once at startup: a stored refresh token becomes a fresh access token, or the user signs in.
export async function restoreSession() {
  const ok = await api.restoreSession().catch(() => false);
  useSession.getState().setStatus(ok ? "signedIn" : "signedOut");
}
