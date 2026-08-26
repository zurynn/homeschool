"use client";

import { useActionState } from "react";
import { addCustomExpectation } from "@/lib/curriculum-actions";

export function AddCustomExpectationForm({
  childId,
  subjectId,
  subjectName,
}: {
  childId: string;
  subjectId: string;
  subjectName: string;
}) {
  const boundAction = addCustomExpectation.bind(null, childId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="rounded-xl bg-surface-container-lowest p-6 shadow-card">
      <h3 className="mb-3 font-display text-base font-semibold text-on-surface">
        Add something not on this list
      </h3>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row">
        <input type="hidden" name="subjectId" value={subjectId} />
        <span className="flex min-h-12 items-center rounded-md border-[1.5px] border-outline-variant bg-surface-container px-3 text-sm text-on-surface-variant sm:w-56">
          {subjectName}
        </span>
        <input
          name="text"
          required
          placeholder="e.g. Practice cursive handwriting daily"
          className="min-h-12 flex-1 rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      {state?.error && <p className="mb-3 text-sm text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add"}
      </button>
    </form>
  );
}
