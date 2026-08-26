"use client";

import { useActionState } from "react";
import { addCustomSubject } from "@/lib/curriculum-actions";

type Child = { id: string; name: string };

export function AddCustomSubjectForm({ childOptions }: { childOptions: Child[] }) {
  const [state, formAction, pending] = useActionState(addCustomSubject, undefined);

  return (
    <form action={formAction} className="rounded-xl bg-surface-container-lowest p-6 shadow-card">
      <h3 className="mb-3 font-display text-base font-semibold text-on-surface">Add a subject</h3>
      <div className="mb-3">
        <label htmlFor="name" className="mb-1.5 block text-sm font-bold text-on-surface">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="e.g. Cooking, Music, Bible study"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      <div className="mb-3">
        <label htmlFor="description" className="mb-1.5 block text-sm font-bold text-on-surface">
          Description (optional)
        </label>
        <input
          id="description"
          name="description"
          placeholder="What this covers"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      {childOptions.length > 0 && (
        <fieldset className="mb-3">
          <legend className="mb-1.5 text-sm font-bold text-on-surface">
            Which kids? (leave blank for all)
          </legend>
          <div className="flex flex-wrap gap-4">
            {childOptions.map((c) => (
              <label key={c.id} className="flex items-center gap-1.5 text-sm text-on-surface-variant">
                <input type="checkbox" name="childIds" value={c.id} className="accent-primary" />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {state?.error && <p className="mb-3 text-sm text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add subject"}
      </button>
    </form>
  );
}
