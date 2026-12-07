import { ActivityIndicator, Pressable, StyleSheet } from "react-native";

import { minTouch } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

import { AppText } from "./AppText";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  busy?: boolean;
  accessibilityHint?: string;
};

export function Button({ label, onPress, variant = "primary", disabled, busy, accessibilityHint }: Props) {
  const t = useTheme();
  const inactive = disabled || busy;
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        {
          borderRadius: t.radius.md,
          paddingHorizontal: t.space.lg,
          backgroundColor: primary ? t.colors.primary : "transparent",
          borderColor: primary ? t.colors.primary : t.colors.border,
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={primary ? t.colors.onPrimary : t.colors.primary} />
      ) : (
        <AppText variant="label" tone={primary ? "onPrimary" : "primary"}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: minTouch, alignItems: "center", justifyContent: "center", borderWidth: 1 },
});
