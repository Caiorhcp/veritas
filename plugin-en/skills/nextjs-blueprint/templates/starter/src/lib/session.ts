import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// cache() dedupes the lookup within one request (layout + page + action).
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/** The real auth check. Call it in every page, action and route that needs a user. */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session.user;
}
