import Link from "next/link";
import { Pencil, ListChecks, ArrowRight, Lightbulb } from "lucide-react";
import { toggleSkipExpectation, removeOverride, removeWorkedExample } from "@/lib/curriculum-actions";
import { ReplaceExpectationForm } from "@/components/ReplaceExpectationForm";
import { AddResourceForm } from "@/components/AddResourceForm";
import { ResourceList } from "@/components/ResourceList";
import { AddWorkedExampleForm } from "@/components/AddWorkedExampleForm";

type Resource = {
  id: string;
  type: "VIDEO" | "LESSON_PLAN" | "IMAGE";
  title: string;
  description: string | null;
  url: string | null;
  body: string | null;
  addedByParentId: string | null;
};

type WorkedExample = {
  id: string;
  question: string;
  solution: string;
  addedByParentId: string | null;
};

type Expectation = {
  id: string;
  strand: string;
  code: string;
  description: string;
  resources: Resource[];
};

// Real worksheet state (Phase 5), computed by the caller from the child's
// latest Worksheet row for this expectation — not a placeholder anymore.
export type WorksheetStatus =
  | { status: "not_started" }
  | { status: "ready"; worksheetId: string }
  | { status: "submitted"; worksheetId: string; score: number; total: number };

function statusPill(skipped: boolean, worksheetStatus: WorksheetStatus) {
  if (skipped) return { label: "Skipped", className: "bg-surface-container text-on-surface-variant" };
  if (worksheetStatus.status === "submitted") {
    return {
      label: `Completed · ${worksheetStatus.score}/${worksheetStatus.total}`,
      className: "bg-brand-green/10 text-brand-green",
    };
  }
  if (worksheetStatus.status === "ready") {
    return { label: "In Progress", className: "bg-secondary/10 text-secondary" };
  }
  return { label: "Not Started", className: "bg-surface-container text-on-surface-variant" };
}

export function ExpectationCard({
  childId,
  expectation,
  skipped,
  replacement,
  currentParentId,
  worksheetStatus,
  workedExamples,
}: {
  childId: string;
  expectation: Expectation;
  skipped: boolean;
  replacement: { id: string; text: string } | null;
  currentParentId: string;
  worksheetStatus: WorksheetStatus;
  workedExamples: WorkedExample[];
}) {
  const status = statusPill(skipped, worksheetStatus);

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
        <details>
          <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
            <Lightbulb size={13} strokeWidth={2} aria-hidden />
            Worked Example ({workedExamples.length})
          </summary>
          <div className="mt-2 flex flex-col gap-3">
            {workedExamples.length === 0 ? (
              <p className="text-xs text-on-surface-variant">
                No worked example yet — your child can generate one from their lesson page.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {workedExamples.map((example) => (
                  <li key={example.id} className="text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-on-surface">{example.question}</span>
                      {example.addedByParentId === currentParentId && (
                        <form action={removeWorkedExample.bind(null, example.id)} className="flex-shrink-0">
                          <button
                            type="submit"
                            className="font-semibold text-on-surface-variant underline hover:text-error"
                          >
                            Remove
                          </button>
                        </form>
                      )}
                    </div>
                    <p className="mt-0.5 whitespace-pre-wrap text-on-surface-variant">
                      {example.solution}
                    </p>
                    {example.addedByParentId === null && (
                      <span className="text-on-surface-variant">— generated example</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <AddWorkedExampleForm expectationId={expectation.id} />
          </div>
        </details>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-outline-variant pt-3">
        {/* Worksheets are child-driven via /kid, not started by the parent
            here — this is a read-only view into what the child has done. */}
        {worksheetStatus.status === "not_started" ? (
          <span className="ml-auto text-xs font-semibold text-on-surface-variant">
            Not started yet
          </span>
        ) : (
          <Link
            href={`/worksheets/${worksheetStatus.worksheetId}`}
            className="ml-auto flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-xs font-bold text-on-primary transition-colors hover:bg-primary-container"
          >
            {worksheetStatus.status === "submitted" ? "View results" : "View progress"}
            <ArrowRight size={13} strokeWidth={2} aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
