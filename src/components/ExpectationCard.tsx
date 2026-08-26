import { Pencil, ListChecks, ArrowRight } from "lucide-react";
import { toggleSkipExpectation, removeOverride } from "@/lib/curriculum-actions";
import { ReplaceExpectationForm } from "@/components/ReplaceExpectationForm";
import { AddResourceForm } from "@/components/AddResourceForm";
import { ResourceList } from "@/components/ResourceList";

type Resource = {
  id: string;
  type: "VIDEO" | "LESSON_PLAN";
  title: string;
  url: string | null;
  body: string | null;
  addedByParentId: string | null;
};

type Expectation = {
  id: string;
  strand: string;
  code: string;
  description: string;
  resources: Resource[];
};

// Cosmetic-only status badge — NOT real progress tracking (that's Phase 6,
// unbuilt). "Skipped" reflects a real SKIP override. "Completed" is a loose
// stand-in for "you customized this," not "the child finished it." The
// Next Up / In Progress split is pure index-based rotation for visual
// variety — no meaning behind it. Never persisted; recomputed on render.
function placeholderStatus(skipped: boolean, replaced: boolean, index: number) {
  if (skipped) return { label: "Skipped", className: "bg-surface-container text-on-surface-variant" };
  if (replaced) return { label: "Completed", className: "bg-brand-green/10 text-brand-green" };
  return index % 2 === 0
    ? { label: "Next Up", className: "bg-surface-container text-on-surface-variant" }
    : { label: "In Progress", className: "bg-secondary/10 text-secondary" };
}

export function ExpectationCard({
  childId,
  expectation,
  skipped,
  replacement,
  currentParentId,
  index,
}: {
  childId: string;
  expectation: Expectation;
  skipped: boolean;
  replacement: { id: string; text: string } | null;
  currentParentId: string;
  index: number;
}) {
  const status = placeholderStatus(skipped, !!replacement, index);

  return (
    <div className="flex flex-col rounded-xl bg-surface-container-lowest p-6 shadow-card">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-pill bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-surface-variant">
          {expectation.strand} · {expectation.code}
        </span>
        <span className={`rounded-pill px-2.5 py-1 text-xs font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>

      <p className={`text-sm text-on-surface ${skipped ? "line-through opacity-60" : ""}`}>
        {replacement ? replacement.text : expectation.description}
      </p>
      {replacement && (
        <p className="mt-1 text-xs font-semibold text-primary">
          Your version — original: {expectation.description}
        </p>
      )}

      <div className="mt-3 flex gap-4">
        {replacement && (
          <form action={removeOverride.bind(null, replacement.id)}>
            <button
              type="submit"
              className="text-xs font-semibold text-on-surface-variant underline hover:text-on-surface"
            >
              Revert
            </button>
          </form>
        )}
        <form action={toggleSkipExpectation.bind(null, childId, expectation.id)}>
          <button
            type="submit"
            className="text-xs font-semibold text-on-surface-variant underline hover:text-on-surface"
          >
            {skipped ? "Restore" : "Skip"}
          </button>
        </form>
      </div>

      <div className="mt-3 flex gap-4">
        <details>
          <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
            <Pencil size={13} strokeWidth={2} aria-hidden />
            {replacement ? "Edit your version" : "Replace"}
          </summary>
          <ReplaceExpectationForm
            childId={childId}
            expectationId={expectation.id}
            initialText={replacement?.text ?? expectation.description}
          />
        </details>
        <details>
          <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
            <ListChecks size={13} strokeWidth={2} aria-hidden />
            Resources ({expectation.resources.length})
          </summary>
          <div className="mt-2">
            <ResourceList resources={expectation.resources} currentParentId={currentParentId} />
            <AddResourceForm curriculumExpectationId={expectation.id} />
          </div>
        </details>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-outline-variant pt-3">
        {/* Placeholder — no lesson content exists yet to resume/start/review
            (Phase 5). Renders for visual completeness only, intentionally
            not wired to anything. */}
        <button
          type="button"
          disabled
          className="ml-auto flex cursor-default items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-xs font-bold text-on-primary opacity-90"
        >
          {status.label === "Completed" ? "Review" : "Start"}
          <ArrowRight size={13} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </div>
  );
}
