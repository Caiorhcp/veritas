import { type Credentials, userSchema } from "@acme/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { ApiError, api } from "@/api/client";

const meKey = ["me"] as const;

// null significa "sem sessão"; qualquer outra falha continua sendo erro.
export const useMe = () =>
  useQuery({
    queryKey: meKey,
    queryFn: () =>
      api("/auth/me", userSchema).catch((e) => {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }),
    retry: false,
  });

export function useAuthMutation(mode: "sign-in" | "sign-up") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Credentials) =>
      api(`/auth/${mode}`, userSchema, { method: "POST", body: credentials }),
    onSuccess: (user) => queryClient.setQueryData(meKey, user),
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api("/auth/sign-out", z.undefined(), { method: "POST" }),
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(meKey, null);
    },
  });
}
