"use client";

import { useActionState } from "react";
import { addWorkedExample } from "@/lib/curriculum-actions";

const fieldClassName =
  "rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none";

export function AddWorkedExampleForm({ expectationId }: { expectationId: string }) {
  const boundAction = addWorkedExample.bind(null, expectationId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="mt-2 flex flex-col gap-2">
      <input name="question" placeholder="Example question" className={fieldClassName} />
      <textarea
        name="solution"
        placeholder="Step-by-step solution"
        rows={3}
        className={fieldClassName}
      />
      {state?.error && <p className="text-xs text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-pill bg-primary px-3 py-1.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add your own example"}
      </button>
    </form>
  );
}
