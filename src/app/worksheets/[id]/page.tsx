import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Download } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { retryWorksheet } from "@/lib/worksheet-actions";
import { WorksheetForm } from "@/components/WorksheetForm";
import { PendingButton } from "@/components/PendingButton";
import type { GeneratedQuestion } from "@/lib/worksheet-generator";

type QuestionResults = Record<string, { correct: boolean; feedback?: string }>;
type QuestionAnswers = Record<string, string>;

export default async function WorksheetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const worksheet = await prisma.worksheet.findUnique({
    where: { id },
    include: { child: true, curriculumExpectation: { include: { subject: true } } },
  });
  if (!worksheet) notFound();

  const isOwningChild = session.childId === worksheet.childId;
  const isOwningParent = !session.childId && session.parentId === worksheet.child.parentId;
  if (!isOwningChild && !isOwningParent) redirect("/login");

  const questions = worksheet.questions as unknown as GeneratedQuestion[];
  const answers = worksheet.answers as QuestionAnswers | null;
  const results = worksheet.results as QuestionResults | null;

  const backHref = isOwningChild
    ? `/kid/${worksheet.curriculumExpectation.subject.slug}`
    : `/children/${worksheet.childId}/curriculum/${worksheet.curriculumExpectation.subject.slug}`;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
      <div>
        <Link href={backHref} className="text-sm font-semibold text-on-surface-variant hover:text-primary">
          ← Back
        </Link>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-primary">
          {worksheet.curriculumExpectation.subject.name} · {worksheet.curriculumExpectation.code}
        </p>
        <h1 className="font-display text-2xl font-semibold text-on-surface">
          {worksheet.child.name}&apos;s worksheet
        </h1>
      </div>

      <div className="rounded-xl bg-surface-container-lowest p-5 shadow-card">
        <p className="text-sm text-on-surface">{worksheet.explanation}</p>
      </div>

      {worksheet.status === "READY" && isOwningChild && (
        <WorksheetForm worksheetId={worksheet.id} questions={questions} />
      )}

      {worksheet.status === "READY" && !isOwningChild && (
        <p className="text-sm text-on-surface-variant">
          {worksheet.child.name} hasn&apos;t answered this one yet.
        </p>
      )}

      {worksheet.status === "SUBMITTED" && answers && results && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-primary/10 p-5 text-center">
            <p className="font-display text-2xl font-bold text-primary">
              {worksheet.score} / {worksheet.totalQuestions}
            </p>
            <p className="text-xs font-semibold text-on-surface-variant">correct</p>
          </div>

          {questions.map((q, i) => {
            const result = results[q.id];
            return (
              <div key={q.id} className="rounded-xl bg-surface-container-lowest p-5 shadow-card">
                <div className="mb-2 flex items-start gap-2">
                  {result?.correct ? (
                    <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-brand-green" aria-hidden />
                  ) : (
                    <XCircle size={18} className="mt-0.5 flex-shrink-0 text-error" aria-hidden />
                  )}
                  <p className="text-sm font-semibold text-on-surface">
                    {i + 1}. {q.prompt}
                  </p>
                </div>
                <p className="ml-6 text-sm text-on-surface-variant">
                  Your answer: <span className="text-on-surface">{answers[q.id] || "(no answer)"}</span>
                </p>
                {q.type !== "FREE_RESPONSE" && !result?.correct && (
                  <p className="ml-6 text-sm text-on-surface-variant">
                    Correct answer: <span className="text-on-surface">{q.correctAnswer}</span>
                  </p>
                )}
                <p className="ml-6 mt-1 text-xs text-on-surface-variant">
                  {q.type === "FREE_RESPONSE" ? result?.feedback : q.explanation}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <a
          href={`/api/worksheets/${worksheet.id}/pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          <Download size={15} strokeWidth={2} aria-hidden />
          Download PDF
        </a>

        {isOwningChild && worksheet.status === "SUBMITTED" && (
          <form action={retryWorksheet.bind(null, worksheet.curriculumExpectationId)}>
            <PendingButton
              pendingLabel="Getting a new worksheet ready…"
              className="rounded-pill border-2 border-outline px-4 py-2 text-sm font-bold text-on-surface hover:border-primary hover:text-primary disabled:opacity-60"
            >
              Try again
            </PendingButton>
          </form>
        )}
      </div>
    </main>
  );
}
