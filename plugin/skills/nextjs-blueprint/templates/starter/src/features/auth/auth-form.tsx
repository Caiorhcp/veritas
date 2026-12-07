"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/atoms/button";
import { FormField } from "@/components/molecules/form-field";
import { authClient } from "@/lib/auth-client";
import type { FieldErrors } from "@/lib/errors";
import { signInInput, signUpInput } from "./schema";

// Organism: one form for both modes. Calls Better Auth over HTTP so the
// built-in rate limiter applies (3 sign-in attempts per 10 s per IP by default).
export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = (mode === "sign-in" ? signInInput : signUpInput).safeParse(values);
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setFieldErrors({});
    setError(null);
    setPending(true);
    const { email, password } = parsed.data;
    const result =
      mode === "sign-in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: String(values.name).trim() });
    setPending(false);
    if (result.error) {
      setError(result.error.message ?? "Could not sign you in. Try again.");
      return;
    }
    router.push("/projects");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {mode === "sign-up" ? (
        <FormField label="Name" name="name" autoComplete="name" required errors={fieldErrors.name} />
      ) : null}
      <FormField label="Email" name="email" type="email" autoComplete="email" required errors={fieldErrors.email} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
        required
        errors={fieldErrors.password}
      />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}
      </Button>
      <p className="text-sm text-fg-muted">
        {mode === "sign-in" ? (
          <>
            No account? <Link className="text-primary underline" href="/sign-up">Create one</Link>
          </>
        ) : (
          <>
            Have an account? <Link className="text-primary underline" href="/sign-in">Sign in</Link>
          </>
        )}
      </p>
    </form>
  );
}
