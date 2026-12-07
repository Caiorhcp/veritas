import { z } from "zod";
import { logger } from "@/lib/logger";

export type ErrorCode = "VALIDATION" | "NOT_FOUND" | "FORBIDDEN" | "CONFLICT";

/** An expected failure the user can act on. Anything else is a bug. */
export class AppError extends Error {
  readonly code: ErrorCode;
  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}

export type FieldErrors = Record<string, string[] | undefined>;
export type ActionError = { ok: false; error: string; fieldErrors?: FieldErrors };
export type ActionResult<T = undefined> = { ok: true; data: T } | ActionError;

/** Turns a thrown error into the shape a form can render. Unknown errors are logged, never shown. */
export function toActionError(err: unknown): ActionError {
  if (err instanceof z.ZodError) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: z.flattenError(err).fieldErrors };
  }
  if (err instanceof AppError) return { ok: false, error: err.message };
  logger.error({ err }, "unexpected action error");
  return { ok: false, error: "Something went wrong. Try again." };
}
