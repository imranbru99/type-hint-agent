"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";

export function StateForm({
  action,
  submit,
  children,
  className,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  submit: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className || "stack-form"}>
      {children}
      {state.error ? (
        <p className="alert" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving" : submit}
      </button>
    </form>
  );
}
