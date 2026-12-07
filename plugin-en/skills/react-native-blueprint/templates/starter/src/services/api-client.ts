import { z } from "zod";

// Same error shape as the Veritas API blueprints: { error: { code, message } }.
const errorBody = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

export const tokensSchema = z.object({ accessToken: z.string(), refreshToken: z.string() });
export type Tokens = z.infer<typeof tokensSchema>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type TokenStorage = {
  getRefreshToken(): Promise<string | null>;
  setRefreshToken(token: string): Promise<void>;
  clear(): Promise<void>;
};

type Deps = {
  baseUrl: string;
  storage: TokenStorage;
  onSessionEnd: () => void;
  fetchFn?: typeof fetch;
};

type RequestInit = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown };

export function createApiClient({ baseUrl, storage, onSessionEnd, fetchFn = fetch }: Deps) {
  let accessToken: string | null = null; // memory only
  let refreshing: Promise<boolean> | null = null;

  async function send(path: string, init: RequestInit): Promise<Response> {
    try {
      return await fetchFn(`${baseUrl}${path}`, {
        method: init.method ?? "GET",
        headers: {
          Accept: "application/json",
          ...(init.body !== undefined && { "Content-Type": "application/json" }),
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch {
      throw new ApiError(0, "NETWORK", "No connection to the server");
    }
  }

  // Single flight: ten parallel 401s trigger one refresh, and all ten wait for it.
  function refresh(): Promise<boolean> {
    refreshing ??= (async () => {
      const refreshToken = await storage.getRefreshToken();
      if (!refreshToken) return false;
      const res = await send("/auth/refresh", { method: "POST", body: { refreshToken } });
      if (!res.ok) {
        await storage.clear();
        return false;
      }
      await setSession(tokensSchema.parse(await res.json()));
      return true;
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  async function setSession(tokens: Tokens) {
    accessToken = tokens.accessToken;
    await storage.setRefreshToken(tokens.refreshToken); // the server rotates it on every refresh
  }

  async function request<T>(path: string, schema: z.ZodType<T>, init: RequestInit = {}): Promise<T> {
    let res = await send(path, init);
    if (res.status === 401 && !path.startsWith("/auth/")) {
      if (await refresh()) res = await send(path, init);
      else {
        accessToken = null;
        onSessionEnd();
      }
    }
    if (!res.ok) {
      const parsed = errorBody.safeParse(await res.json().catch(() => null));
      throw parsed.success
        ? new ApiError(res.status, parsed.data.error.code, parsed.data.error.message)
        : new ApiError(res.status, `HTTP_${res.status}`, "Unexpected server response");
    }
    return schema.parse(res.status === 204 ? undefined : await res.json());
  }

  async function signOut() {
    accessToken = null;
    await storage.clear();
  }

  return { request, setSession, restoreSession: refresh, signOut };
}

export type ApiClient = ReturnType<typeof createApiClient>;
