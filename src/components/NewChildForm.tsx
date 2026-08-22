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
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Name</span>
        <input name="name" required className="rounded border px-3 py-2" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Grade</span>
        <input
          name="grade"
          type="number"
          min={1}
          max={12}
          required
          className="rounded border px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">PIN (4-6 digits)</span>
        <input
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="\d{4,6}"
          required
          className="rounded border px-3 py-2"
        />
      </label>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-3 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Adding…" : "Add child"}
      </button>
    </form>
  );
}
