import pino from "pino";

// JSON lines to stdout: Vercel, Docker and most log drains read them as-is.
// Never log request bodies, passwords, tokens or session cookies.
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: ["password", "*.password", "token", "*.token", "headers.cookie", "headers.authorization"],
});
