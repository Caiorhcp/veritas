import { Text, type TextProps } from "react-native";

import { useTheme } from "@/theme/useTheme";
import type { type as typeScale } from "@/theme/tokens";

type Props = TextProps & {
  variant?: keyof typeof typeScale;
  tone?: "text" | "textMuted" | "primary" | "danger" | "onPrimary";
};

// Font scaling stays on; large display text is capped so layouts survive 200%+ settings.
const maxScale = { caption: 2, body: 2, label: 2, title: 1.6, display: 1.4 } as const;

export function AppText({ variant = "body", tone = "text", style, ...rest }: Props) {
  const t = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={maxScale[variant]}
      style={[t.type[variant], { color: t.colors[tone] }, style]}
      {...rest}
    />
  );
}
