"use client";

import { useActionState } from "react";
import { addResource } from "@/lib/curriculum-actions";

export function AddResourceForm({
  curriculumExpectationId,
  customSubjectId,
}: {
  curriculumExpectationId?: string;
  customSubjectId?: string;
}) {
  const boundAction = addResource.bind(null, { curriculumExpectationId, customSubjectId });
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="mt-2 flex flex-col gap-2">
      <div className="flex gap-4 text-xs text-slate">
        <label className="flex items-center gap-1.5">
          <input type="radio" name="type" value="VIDEO" defaultChecked className="accent-waypoint" />
          Video
        </label>
        <label className="flex items-center gap-1.5">
          <input type="radio" name="type" value="LESSON_PLAN" className="accent-waypoint" />
          Lesson plan
        </label>
      </div>
      <input
        name="title"
        required
        placeholder="Title"
        className="rounded-sm border-[1.5px] border-rule bg-white px-3 py-2 text-sm text-ink focus:border-waypoint focus:outline-none"
      />
      <input
        name="url"
        placeholder="Video URL (if video)"
        className="rounded-sm border-[1.5px] border-rule bg-white px-3 py-2 text-sm text-ink focus:border-waypoint focus:outline-none"
      />
      <textarea
        name="body"
        placeholder="Lesson plan text (if lesson plan)"
        rows={2}
        className="rounded-sm border-[1.5px] border-rule bg-white px-3 py-2 text-sm text-ink focus:border-waypoint focus:outline-none"
      />
      {state?.error && <p className="text-xs text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-pill bg-ink px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add resource"}
      </button>
    </form>
  );
}
