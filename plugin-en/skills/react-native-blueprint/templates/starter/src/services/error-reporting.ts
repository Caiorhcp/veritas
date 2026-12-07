// The one place errors leave the app. Swap the body for Sentry (or another provider)
// without touching callers: see references/release-and-operations.md.
export function reportError(error: unknown, context?: Record<string, string>) {
  if (__DEV__) {
    console.error("[reportError]", error, context);
    return;
  }
  // Production: send to the provider. Never attach tokens, passwords or form values.
}
