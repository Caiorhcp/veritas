import type { ErrorCode } from "@acme/shared";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly status: ContentfulStatusCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new AppError("NOT_FOUND", 404, `${what} not found`);
export const unauthorized = (message = "Sign in required") =>
  new AppError("UNAUTHORIZED", 401, message);
export const conflict = (message: string) => new AppError("CONFLICT", 409, message);
