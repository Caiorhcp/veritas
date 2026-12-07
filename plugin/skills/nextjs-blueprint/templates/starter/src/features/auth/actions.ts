"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Sign-out is safe as a Server Action (nothing to brute-force); nextCookies()
// in lib/auth.ts clears the cookie. Sign-in and sign-up use the auth client.
export async function signOutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/sign-in");
}
