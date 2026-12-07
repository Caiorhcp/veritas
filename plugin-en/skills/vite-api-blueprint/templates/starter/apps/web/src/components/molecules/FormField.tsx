import type { ComponentProps } from "react";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";

type Props = ComponentProps<"input"> & { id: string; label: string; error?: string };

export function FormField({ id, label, error, ...input }: Props) {
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
