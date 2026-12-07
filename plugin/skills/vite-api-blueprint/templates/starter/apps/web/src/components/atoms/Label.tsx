import type { ComponentProps } from "react";

export function Label({ className = "", ...props }: ComponentProps<"label">) {
  // biome-ignore lint/a11y/noLabelWithoutControl: o htmlFor chega pelas props.
  return <label className={`text-sm font-medium text-fg ${className}`} {...props} />;
}
