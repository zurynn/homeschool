"use client";

import { useActionState } from "react";
import { addCustomExpectation } from "@/lib/curriculum-actions";

type Subject = { id: string; name: string };

export function AddCustomExpectationForm({
  childId,
  subjects,
}: {
  childId: string;
  subjects: Subject[];
}) {
  const boundAction = addCustomExpectation.bind(null, childId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="rounded-md border border-rule bg-white p-5">
      <h3 className="mb-3 font-display text-base font-semibold">Add something not on this list</h3>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row">
        <select
          name="subjectId"
          required
          defaultValue=""
          className="rounded-sm border-[1.5px] border-rule bg-white px-3 py-2.5 text-sm text-ink focus:border-waypoint focus:outline-none sm:w-56"
        >
          <option value="" disabled>
            Subject
          </option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          name="text"
          required
          placeholder="e.g. Practice cursive handwriting daily"
          className="flex-1 rounded-sm border-[1.5px] border-rule bg-white px-3 py-2.5 text-sm text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      {state?.error && <p className="mb-3 text-[13px] text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-pill bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add"}
      </button>
    </form>
  );
}
