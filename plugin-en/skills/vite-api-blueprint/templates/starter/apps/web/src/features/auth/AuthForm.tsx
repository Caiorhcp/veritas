import { credentialsSchema } from "@acme/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import { useAuthMutation } from "./api";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const navigate = useNavigate();
  const auth = useAuthMutation(mode);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(credentialsSchema) });

  const onSubmit = handleSubmit((values) =>
    auth.mutate(values, { onSuccess: () => navigate("/projects", { replace: true }) }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
        error={errors.password?.message}
        {...register("password")}
      />
      {auth.error && (
        <p role="alert" className="text-sm text-danger">
          {auth.error.message}
        </p>
      )}
      <Button type="submit" disabled={auth.isPending}>
        {mode === "sign-in" ? "Sign in" : "Create account"}
      </Button>
    </form>
  );
}
