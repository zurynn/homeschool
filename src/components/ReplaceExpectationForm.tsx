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
        className="rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
      />
      {state?.error && <p className="text-xs text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-pill bg-primary px-3 py-1.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save your version"}
      </button>
    </form>
  );
}
