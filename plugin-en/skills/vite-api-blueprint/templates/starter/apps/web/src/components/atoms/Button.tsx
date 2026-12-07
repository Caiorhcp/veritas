import type { ComponentProps } from "react";

const variants = {
  primary: "bg-accent text-on-accent hover:bg-accent/90",
  secondary: "border border-border bg-surface text-fg hover:bg-border/50",
  ghost: "text-fg hover:bg-surface",
  danger: "text-danger hover:bg-danger/10",
} as const;

type Props = ComponentProps<"button"> & { variant?: keyof typeof variants };

export function Button({ variant = "primary", type = "button", className = "", ...props }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
