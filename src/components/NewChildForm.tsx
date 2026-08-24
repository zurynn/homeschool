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
        <label htmlFor="name" className="mb-1.5 block text-[13px] font-bold text-ink">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3.5 py-3 text-[14.5px] text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      <div className="mb-5">
        <label htmlFor="grade" className="mb-1.5 block text-[13px] font-bold text-ink">
          Grade
        </label>
        <input
          id="grade"
          name="grade"
          type="number"
          min={1}
          max={12}
          required
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3.5 py-3 text-[14.5px] text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      <div className="mb-6">
        <label htmlFor="pin" className="mb-1.5 block text-[13px] font-bold text-ink">
          PIN (4-6 digits)
        </label>
        <input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="\d{4,6}"
          required
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3.5 py-3 text-[14.5px] text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      {state?.error && <p className="mb-4 text-[13px] text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-pill bg-ink py-3.5 text-[14.5px] font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add child"}
      </button>
    </form>
  );
}
