"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormField } from "@/components/molecules/form-field";
import { SubmitButton } from "@/components/molecules/submit-button";
import type { ActionResult } from "@/lib/errors";
import { createProjectAction } from "../actions";

export function ProjectForm() {
  const [state, formAction] = useActionState<ActionResult | null, FormData>(createProjectAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4" noValidate>
      <FormField label="Name" name="name" required maxLength={80} errors={fieldErrors?.name} />
      <FormField label="Description" name="description" hint="Optional" maxLength={500} errors={fieldErrors?.description} />
      {state && !state.ok ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      <SubmitButton className="self-start">Add project</SubmitButton>
    </form>
  );
}
