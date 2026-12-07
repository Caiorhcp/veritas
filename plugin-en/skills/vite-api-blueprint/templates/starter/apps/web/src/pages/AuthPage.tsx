import { Link } from "react-router";
import { AuthForm } from "@/features/auth/AuthForm";

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  const signIn = mode === "sign-in";
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-6 px-4">
      <h1 className="text-2xl font-semibold">{signIn ? "Sign in" : "Create your account"}</h1>
      <AuthForm key={mode} mode={mode} />
      <p className="text-sm text-muted">
        {signIn ? "No account yet? " : "Already have an account? "}
        <Link className="text-accent underline" to={signIn ? "/sign-up" : "/sign-in"}>
          {signIn ? "Create one" : "Sign in"}
        </Link>
      </p>
    </main>
  );
}
