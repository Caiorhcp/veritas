import type { ComponentProps } from "react";

export function Label({ className = "", ...props }: ComponentProps<"label">) {
  return <label className={`text-sm font-medium text-fg ${className}`} {...props} />;
}
