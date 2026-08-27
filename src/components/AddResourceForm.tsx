"use client";

import { useActionState } from "react";
import { addResource } from "@/lib/curriculum-actions";
import { addAdminResource } from "@/lib/admin-actions";

export function AddResourceForm({
  curriculumExpectationId,
  customSubjectId,
  asAdmin = false,
}: {
  curriculumExpectationId?: string;
  customSubjectId?: string;
  asAdmin?: boolean;
}) {
  const boundAction = asAdmin
    ? addAdminResource.bind(null, curriculumExpectationId!)
    : addResource.bind(null, { curriculumExpectationId, customSubjectId });
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="mt-2 flex flex-col gap-2">
      <div className="flex gap-4 text-xs text-on-surface-variant">
        <label className="flex items-center gap-1.5">
          <input type="radio" name="type" value="VIDEO" defaultChecked className="accent-primary" />
          Video
        </label>
        <label className="flex items-center gap-1.5">
          <input type="radio" name="type" value="LESSON_PLAN" className="accent-primary" />
          Lesson plan
        </label>
      </div>
      <input
        name="title"
        required
        placeholder="Title"
        className="rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
      />
      <input
        name="url"
        placeholder="Video URL (if video)"
        className="rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
      />
      <textarea
        name="body"
        placeholder="Lesson plan text (if lesson plan)"
        rows={2}
        className="rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
      />
      {state?.error && <p className="text-xs text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-pill bg-primary px-3 py-1.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add resource"}
      </button>
    </form>
  );
}
