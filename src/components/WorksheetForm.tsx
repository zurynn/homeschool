"use client";

import { useActionState } from "react";
import { submitWorksheet } from "@/lib/worksheet-actions";
import type { GeneratedQuestion } from "@/lib/worksheet-generator";

const inputClassName =
  "w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface focus:border-primary focus:outline-none";

export function WorksheetForm({
  worksheetId,
  questions,
}: {
  worksheetId: string;
  questions: GeneratedQuestion[];
}) {
  const boundAction = submitWorksheet.bind(null, worksheetId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {questions.map((q, i) => (
        <div key={q.id} className="rounded-xl bg-surface-container-lowest p-5 shadow-card">
          <p className="mb-3 text-sm font-semibold text-on-surface">
            {i + 1}. {q.prompt}
          </p>
          {q.type === "MULTIPLE_CHOICE" && (
            <div className="flex flex-col gap-2">
              {q.choices.map((choice, ci) => (
                <label key={ci} className="flex items-center gap-2 text-sm text-on-surface">
                  <input type="radio" name={q.id} value={choice} required className="accent-primary" />
                  {choice}
                </label>
              ))}
            </div>
          )}
          {q.type === "SHORT_ANSWER" && (
            <input type="text" name={q.id} required className={`min-h-12 ${inputClassName}`} />
          )}
          {q.type === "FREE_RESPONSE" && (
            <textarea name={q.id} required rows={3} className={`py-2 ${inputClassName}`} />
          )}
        </div>
      ))}

      {state?.error && <p className="text-sm text-error">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="min-h-14 rounded-pill bg-primary px-6 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Checking your answers…" : "Submit"}
      </button>
    </form>
  );
}
