import { StyleSheet, TextInput, type TextInputProps } from "react-native";

import { minTouch } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

type Props = TextInputProps & { invalid?: boolean };

export function TextField({ invalid, style, ...rest }: Props) {
  const t = useTheme();
  return (
    <TextInput
      placeholderTextColor={t.colors.textMuted}
      style={[
        styles.base,
        t.type.body,
        {
          color: t.colors.text,
          backgroundColor: t.colors.surface,
          borderColor: invalid ? t.colors.danger : t.colors.border,
          borderRadius: t.radius.md,
          paddingHorizontal: t.space.md,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({ base: { minHeight: minTouch, borderWidth: 1 } });
