import { View } from "react-native";
import type { TextInputProps } from "react-native";

import { AppText } from "@/components/atoms/AppText";
import { TextField } from "@/components/atoms/TextField";
import { useTheme } from "@/theme/useTheme";

type Props = TextInputProps & { label: string; error?: string };

export function FormField({ label, error, ...input }: Props) {
  const t = useTheme();
  return (
    <View style={{ gap: t.space.xs }}>
      <AppText variant="label" importantForAccessibility="no">
        {label}
      </AppText>
      {/* the label is repeated on the input so screen readers announce it on focus */}
      <TextField accessibilityLabel={label} invalid={!!error} {...input} />
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
