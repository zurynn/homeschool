"use client";

import { useActionState } from "react";
import { addCustomSubject } from "@/lib/curriculum-actions";

type Child = { id: string; name: string };

export function AddCustomSubjectForm({ childOptions }: { childOptions: Child[] }) {
  const [state, formAction, pending] = useActionState(addCustomSubject, undefined);

  return (
    <form action={formAction} className="rounded-md border border-rule bg-white p-5">
      <h3 className="mb-3 font-display text-base font-semibold">Add a subject</h3>
      <div className="mb-3">
        <label htmlFor="name" className="mb-1.5 block text-[13px] font-bold text-ink">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="e.g. Cooking, Music, Bible study"
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3 py-2.5 text-sm text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      <div className="mb-3">
        <label htmlFor="description" className="mb-1.5 block text-[13px] font-bold text-ink">
          Description (optional)
        </label>
        <input
          id="description"
          name="description"
          placeholder="What this covers"
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3 py-2.5 text-sm text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      {childOptions.length > 0 && (
        <fieldset className="mb-3">
          <legend className="mb-1.5 text-[13px] font-bold text-ink">
            Which kids? (leave blank for all)
          </legend>
          <div className="flex flex-wrap gap-4">
            {childOptions.map((c) => (
              <label key={c.id} className="flex items-center gap-1.5 text-sm text-slate">
                <input type="checkbox" name="childIds" value={c.id} className="accent-waypoint" />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {state?.error && <p className="mb-3 text-[13px] text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-pill bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add subject"}
      </button>
    </form>
  );
}
