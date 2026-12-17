"use client";

import { createContext, startTransition, useActionState, useContext, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

const PendingContext = createContext(false);

/**
 * Form bound to a server action, showing its error or success message.
 * Submits manually so React does not clear the user's input when validation fails;
 * `resetOnSuccess` remounts the fields after a successful create.
 */
export function ActionForm({ action, children, className, resetOnSuccess }: { action: Action; children: ReactNode; className?: string; resetOnSuccess?: boolean }) {
  const [state, formAction, pending] = useActionState(action, null);
  const [seen, setSeen] = useState(state);
  const [generation, setGeneration] = useState(0);
  if (seen !== state) {
    setSeen(state);
    if (resetOnSuccess && state?.ok) setGeneration((g) => g + 1);
  }
  return (
    <form
      key={generation}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => formAction(data));
      }}
    >
      {state?.error ? (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-[14px] font-medium text-red-700 ring-1 ring-red-600/15">
          {state.error}
        </p>
      ) : null}
      {state?.ok && state.message ? (
        <p role="status" className="mb-5 rounded-xl bg-leaf-50 px-4 py-3 text-[14px] font-medium text-leaf-700 ring-1 ring-leaf-600/15">
          {state.message}
        </p>
      ) : null}
      <PendingContext value={pending}>{children}</PendingContext>
    </form>
  );
}

export function SubmitButton({ children, pendingText = "Menyimpan…", variant = "primary", className, name, value }: { children: ReactNode; pendingText?: string; variant?: "primary" | "secondary" | "danger"; className?: string; name?: string; value?: string }) {
  const contextPending = useContext(PendingContext);
  const { pending: formPending } = useFormStatus();
  const pending = contextPending || formPending;
  const styles = {
    primary: "bg-brand-700 text-white hover:bg-brand-800",
    secondary: "bg-white text-ink ring-1 ring-ink/10 hover:bg-paper",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={cn("inline-flex items-center justify-center rounded-full px-5 py-2.5 text-[13.5px] font-semibold transition-colors disabled:opacity-60", styles[variant], className)}
    >
      {pending ? pendingText : children}
    </button>
  );
}

/** A tiny form with a confirm() guard, used for delete and toggle actions. */
export function ConfirmButton({ action, confirmText, children, className, hidden }: { action: (formData: FormData) => Promise<void>; confirmText: string; children: ReactNode; className?: string; hidden?: Record<string, string | number> }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      {hidden ? Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />) : null}
      <button type="submit" className={cn("rounded-full px-3 py-1.5 text-[13px] font-semibold text-red-700 transition-colors hover:bg-red-50", className)}>
        {children}
      </button>
    </form>
  );
}
