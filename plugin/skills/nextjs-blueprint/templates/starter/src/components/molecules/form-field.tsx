import type { ComponentProps } from "react";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";

// Label + input + error, wired for screen readers: the error is announced
// with the field (aria-describedby) and the field is marked invalid.
export function FormField({
  label,
  name,
  errors,
  hint,
  ...inputProps
}: { label: string; name: string; errors?: string[]; hint?: string } & ComponentProps<"input">) {
  const id = inputProps.id ?? name;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [hint ? hintId : null, errors?.length ? errorId : null].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
      {errors?.length ? (
        <p id={errorId} className="text-sm text-danger">
          {errors.join(" ")}
        </p>
      ) : null}
    </div>
  );
}
