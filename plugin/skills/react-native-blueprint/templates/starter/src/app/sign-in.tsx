import { AppText } from "@/components/atoms/AppText";
import { Screen } from "@/components/templates/Screen";
import { useSignIn } from "@/features/auth/api";
import { SignInForm } from "@/features/auth/SignInForm";
import { ApiError } from "@/services/api-client";

// Rotas só compõem; a lógica mora em features/.
export default function SignInScreen() {
  const signIn = useSignIn();
  const error =
    signIn.error instanceof ApiError && signIn.error.status === 401
      ? "Wrong email or password"
      : signIn.error
        ? "Could not sign in. Check your connection and try again."
        : undefined;

  return (
    <Screen>
      <AppText variant="display" accessibilityRole="header">
        Welcome back
      </AppText>
      <SignInForm onSubmit={(v) => signIn.mutate(v)} busy={signIn.isPending} error={error} />
    </Screen>
  );
}
