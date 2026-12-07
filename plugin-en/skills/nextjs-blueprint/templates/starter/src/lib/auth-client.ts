import { createAuthClient } from "better-auth/react";

// Browser-side client. Sign-in and sign-up go through it, over HTTP to
// /api/auth, because only those requests pass Better Auth's rate limiter;
// server-side auth.api.* calls are not rate limited.
export const authClient = createAuthClient();
