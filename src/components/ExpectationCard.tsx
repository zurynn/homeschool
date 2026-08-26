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
  if (skipped) return { label: "Skipped", className: "bg-rule text-slate" };
  if (replaced) return { label: "Completed", className: "bg-meadow/10 text-meadow" };
  return index % 2 === 0
    ? { label: "Next Up", className: "bg-rule text-slate" }
    : { label: "In Progress", className: "bg-waypoint/10 text-waypoint" };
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
    <div className="flex flex-col rounded-md border border-rule bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-pill bg-paper px-2.5 py-1 text-xs font-semibold text-slate">
          {expectation.strand} · {expectation.code}
        </span>
        <span className={`rounded-pill px-2.5 py-1 text-xs font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>

      <p className={`text-sm text-ink ${skipped ? "line-through opacity-60" : ""}`}>
        {replacement ? replacement.text : expectation.description}
      </p>
      {replacement && (
        <p className="mt-1 text-xs font-semibold text-waypoint">
          Your version — original: {expectation.description}
        </p>
      )}

      <div className="mt-3 flex gap-4">
        {replacement && (
          <form action={removeOverride.bind(null, replacement.id)}>
            <button
              type="submit"
              className="text-xs font-semibold text-slate underline hover:text-ink"
            >
              Revert
            </button>
          </form>
        )}
        <form action={toggleSkipExpectation.bind(null, childId, expectation.id)}>
          <button
            type="submit"
            className="text-xs font-semibold text-slate underline hover:text-ink"
          >
            {skipped ? "Restore" : "Skip"}
          </button>
        </form>
      </div>

      <div className="mt-3 flex gap-4">
        <details>
          <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate hover:text-ink">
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
          <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate hover:text-ink">
            <ListChecks size={13} strokeWidth={2} aria-hidden />
            Resources ({expectation.resources.length})
          </summary>
          <div className="mt-2">
            <ResourceList resources={expectation.resources} currentParentId={currentParentId} />
            <AddResourceForm curriculumExpectationId={expectation.id} />
          </div>
        </details>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-rule pt-3">
        {/* Placeholder — no lesson content exists yet to resume/start/review
            (Phase 5). Renders for visual completeness only, intentionally
            not wired to anything. */}
        <button
          type="button"
          disabled
          className="ml-auto flex cursor-default items-center gap-1.5 rounded-pill bg-ink px-4 py-2 text-xs font-bold text-white opacity-90"
        >
          {status.label === "Completed" ? "Review" : "Start"}
          <ArrowRight size={13} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </div>
  );
}
