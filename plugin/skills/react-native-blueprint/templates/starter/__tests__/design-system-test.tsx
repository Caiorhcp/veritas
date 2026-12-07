import { fireEvent, render, screen } from "@testing-library/react-native";

import { Button } from "@/components/atoms/Button";
import { colors } from "@/theme/tokens";

// Razão de contraste por luminância relativa (WCAG 2.x).
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(["light", "dark"] as const)("%s palette", (scheme) => {
  const c = colors[scheme];
  test.each([
    ["text", "background"],
    ["text", "surface"],
    ["textMuted", "background"],
    ["onPrimary", "primary"],
    ["danger", "background"],
  ] as const)("%s on %s meets 4.5:1", (fg, bg) => {
    expect(contrast(c[fg], c[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

test("Button exposes role, label and busy state, and blocks presses while busy", async () => {
  const onPress = jest.fn();
  const { rerender } = await render(<Button label="Save" onPress={onPress} />);
  await fireEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(onPress).toHaveBeenCalledTimes(1);

  await rerender(<Button label="Save" onPress={onPress} busy />);
  const button = screen.getByRole("button", { name: "Save" });
  expect(button).toBeBusy();
  await fireEvent.press(button);
  expect(onPress).toHaveBeenCalledTimes(1);
});
