import { type ApiErrorBody, apiErrorSchema } from "@acme/shared";
import type { z } from "zod";
import { env } from "@/env";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody["error"],
  ) {
    super(body.message);
  }
}

type Init = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown };

// Toda resposta passa pelo schema compartilhado: divergência de contrato quebra aqui, não num componente.
export async function api<S extends z.ZodType>(
  path: string,
  schema: S,
  init: Init = {},
): Promise<z.infer<S>> {
  const res = await fetch(`${env.VITE_API_URL}${path}`, {
    method: init.method ?? "GET",
    credentials: "include",
    headers: init.body === undefined ? undefined : { "content-type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(await res.json().catch(() => null));
    throw new ApiError(
      res.status,
      parsed.success ? parsed.data.error : { code: "INTERNAL", message: `HTTP ${res.status}` },
    );
  }
  return schema.parse(res.status === 204 ? undefined : await res.json());
}
