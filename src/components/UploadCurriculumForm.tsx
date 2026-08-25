"use client";

import { useActionState } from "react";
import { uploadCurriculumDocument } from "@/lib/curriculum-upload-actions";

export function UploadCurriculumForm() {
  const [state, formAction, pending] = useActionState(uploadCurriculumDocument, undefined);

  return (
    <form action={formAction} className="rounded-md border border-rule bg-white p-5">
      <h3 className="mb-3 font-display text-base font-semibold">Upload a curriculum document</h3>
      <p className="mb-4 text-xs text-slate">
        PDF only for now. Claude reads it and adds the expectations it finds to the shared
        library, tagged with the name you give it below.
      </p>
      <div className="mb-3">
        <label htmlFor="sourceLabel" className="mb-1.5 block text-[13px] font-bold text-ink">
          Name this curriculum
        </label>
        <input
          id="sourceLabel"
          name="sourceLabel"
          required
          placeholder="e.g. French Immersion Grade 4"
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3 py-2.5 text-sm text-ink focus:border-waypoint focus:outline-none"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="file" className="mb-1.5 block text-[13px] font-bold text-ink">
          PDF file
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept="application/pdf"
          required
          className="w-full text-sm text-ink"
        />
      </div>
      {state?.error && <p className="mb-3 text-[13px] text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-pill bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Uploading and parsing…" : "Upload"}
      </button>
    </form>
  );
}
