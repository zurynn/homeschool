"use client";

import { useActionState } from "react";
import { replaceExpectation } from "@/lib/curriculum-actions";

export function ReplaceExpectationForm({
  childId,
  expectationId,
  initialText,
}: {
  childId: string;
  expectationId: string;
  initialText: string;
}) {
  const boundAction = replaceExpectation.bind(null, childId, expectationId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="mt-2 flex flex-col gap-2">
      <textarea
        name="text"
        defaultValue={initialText}
        rows={2}
        required
        className="rounded-sm border-[1.5px] border-rule bg-white px-3 py-2 text-sm text-ink focus:border-waypoint focus:outline-none"
      />
      {state?.error && <p className="text-xs text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-pill bg-ink px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save your version"}
      </button>
    </form>
  );
}
