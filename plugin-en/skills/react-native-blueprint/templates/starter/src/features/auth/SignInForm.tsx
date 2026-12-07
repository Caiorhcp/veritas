import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { AppText } from "@/components/atoms/AppText";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import { useTheme } from "@/theme/useTheme";

import { signInSchema, type SignInInput, type SignInValues } from "./schema";

type Props = {
  onSubmit: (values: SignInValues) => void;
  busy?: boolean;
  error?: string;
};

// Presentational organism: validation here, network in the screen. Easy to test without mocks.
export function SignInForm({ onSubmit, busy, error }: Props) {
  const t = useTheme();
  const { control, handleSubmit, formState } = useForm<SignInInput, unknown, SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <View style={{ gap: t.space.lg }}>
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <FormField
            label="Email"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={formState.errors.email?.message}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            testID="email"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <FormField
            label="Password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={formState.errors.password?.message}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            testID="password"
          />
        )}
      />
      {error ? (
        <AppText tone="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <Button label="Sign in" busy={busy} onPress={handleSubmit(onSubmit)} />
    </View>
  );
}
