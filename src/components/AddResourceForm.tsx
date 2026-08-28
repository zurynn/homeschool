"use client";

import { useActionState, useState } from "react";
import { addResource } from "@/lib/curriculum-actions";
import { addAdminResource } from "@/lib/admin-actions";

const fieldClassName =
  "rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none";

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
  const [type, setType] = useState<"VIDEO" | "LESSON_PLAN" | "IMAGE">("VIDEO");

  return (
    <form action={formAction} encType="multipart/form-data" className="mt-2 flex flex-col gap-2">
      <div className="flex gap-4 text-xs text-on-surface-variant">
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="type"
            value="VIDEO"
            checked={type === "VIDEO"}
            onChange={() => setType("VIDEO")}
            className="accent-primary"
          />
          Video
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="type"
            value="LESSON_PLAN"
            checked={type === "LESSON_PLAN"}
            onChange={() => setType("LESSON_PLAN")}
            className="accent-primary"
          />
          Lesson plan
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="type"
            value="IMAGE"
            checked={type === "IMAGE"}
            onChange={() => setType("IMAGE")}
            className="accent-primary"
          />
          Image
        </label>
      </div>
      <input name="title" required placeholder="Title" className={fieldClassName} />
      {type === "VIDEO" && (
        <input name="url" placeholder="Video URL" className={fieldClassName} />
      )}
      {type === "LESSON_PLAN" && (
        <textarea name="body" placeholder="Lesson plan text" rows={2} className={fieldClassName} />
      )}
      {type === "IMAGE" && (
        <>
          <input
            name="image"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="text-sm text-on-surface"
          />
          <input name="description" placeholder="Caption (optional)" className={fieldClassName} />
        </>
      )}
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
