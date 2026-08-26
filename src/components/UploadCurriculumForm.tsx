"use client";

import { useActionState } from "react";
import { uploadCurriculumDocument } from "@/lib/curriculum-upload-actions";

export function UploadCurriculumForm() {
  const [state, formAction, pending] = useActionState(uploadCurriculumDocument, undefined);

  return (
    <form action={formAction} className="rounded-xl bg-surface-container-lowest p-6 shadow-card">
      <h3 className="mb-3 font-display text-base font-semibold text-on-surface">
        Upload a curriculum document
      </h3>
      <p className="mb-4 text-xs text-on-surface-variant">
        PDF only for now. Claude reads it and adds the expectations it finds to the shared
        library, tagged with the name you give it below.
      </p>
      <div className="mb-3">
        <label htmlFor="sourceLabel" className="mb-1.5 block text-sm font-bold text-on-surface">
          Name this curriculum
        </label>
        <input
          id="sourceLabel"
          name="sourceLabel"
          required
          placeholder="e.g. French Immersion Grade 4"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="file" className="mb-1.5 block text-sm font-bold text-on-surface">
          PDF file
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept="application/pdf"
          required
          className="w-full text-sm text-on-surface"
        />
      </div>
      {state?.error && <p className="mb-3 text-sm text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Uploading and parsing…" : "Upload"}
      </button>
    </form>
  );
}
