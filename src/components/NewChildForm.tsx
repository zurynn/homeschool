"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions";

export function NewChildForm({
  action,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex flex-col">
      <div className="mb-5">
        <label htmlFor="name" className="mb-1.5 block text-sm font-bold text-on-surface">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      <div className="mb-5">
        <label htmlFor="grade" className="mb-1.5 block text-sm font-bold text-on-surface">
          Grade
        </label>
        <input
          id="grade"
          name="grade"
          type="number"
          min={1}
          max={12}
          required
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      <div className="mb-6">
        <label htmlFor="pin" className="mb-1.5 block text-sm font-bold text-on-surface">
          PIN (4-6 digits)
        </label>
        <input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="\d{4,6}"
          required
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      {state?.error && <p className="mb-4 text-sm text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="min-h-14 w-full rounded-md bg-primary text-base font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add child"}
      </button>
    </form>
  );
}
