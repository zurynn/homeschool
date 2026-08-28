import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { removeOverride } from "@/lib/curriculum-actions";
import { getEffectiveExpectations } from "@/lib/curriculum-query";
import { AddCustomExpectationForm } from "@/components/AddCustomExpectationForm";
import { ExpectationCard, type WorksheetStatus } from "@/components/ExpectationCard";

export default async function SubjectCurriculumPage({
  params,
}: {
  params: Promise<{ id: string; subject: string }>;
}) {
  const { id, subject: subjectSlug } = await params;
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const child = await prisma.child.findUnique({ where: { id } });
  if (!child || child.parentId !== session.parentId) redirect("/home");

  const subject = await prisma.subject.findUnique({ where: { slug: subjectSlug } });
  if (!subject) notFound();

  const [effective, added] = await Promise.all([
    getEffectiveExpectations(child.id, subject.id, child.grade),
    prisma.childCurriculumOverride.findMany({
      where: { childId: child.id, type: "ADD", subjectId: subject.id },
    }),
  ]);

  const [latestWorksheets, workedExamples] = await Promise.all([
    prisma.worksheet.findMany({
      where: {
        childId: child.id,
        curriculumExpectationId: { in: effective.map((e) => e.expectation.id) },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.workedExample.findMany({
      where: { curriculumExpectationId: { in: effective.map((e) => e.expectation.id) } },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  const latestByExpectation = new Map<string, (typeof latestWorksheets)[number]>();
  for (const w of latestWorksheets) {
    if (!latestByExpectation.has(w.curriculumExpectationId)) {
      latestByExpectation.set(w.curriculumExpectationId, w);
    }
  }
  function worksheetStatusFor(expectationId: string): WorksheetStatus {
    const w = latestByExpectation.get(expectationId);
    if (!w) return { status: "not_started" };
    if (w.status === "SUBMITTED") {
      return { status: "submitted", worksheetId: w.id, score: w.score ?? 0, total: w.totalQuestions };
    }
    return { status: "ready", worksheetId: w.id };
  }
  const workedExamplesByExpectation = new Map<string, typeof workedExamples>();
  for (const example of workedExamples) {
    const list = workedExamplesByExpectation.get(example.curriculumExpectationId) ?? [];
    list.push(example);
    workedExamplesByExpectation.set(example.curriculumExpectationId, list);
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-8 py-10">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-on-surface">{subject.name}</h1>
      </div>

      {effective.length === 0 && added.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          No {subject.name} expectations for Grade {child.grade} yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {effective.map(({ expectation, skipped, replacementId, effectiveText }) => (
            <ExpectationCard
              key={expectation.id}
              childId={child.id}
              expectation={expectation}
              skipped={skipped}
              replacement={replacementId ? { id: replacementId, text: effectiveText } : null}
              currentParentId={session.parentId}
              worksheetStatus={worksheetStatusFor(expectation.id)}
              workedExamples={workedExamplesByExpectation.get(expectation.id) ?? []}
            />
          ))}

          {added.map((o) => (
            <div
              key={o.id}
              className="flex flex-col rounded-xl bg-surface-container-lowest p-5 shadow-card"
            >
              <p className="mb-2 text-xs font-semibold text-brand-green">Added by you</p>
              <p className="flex-1 text-sm text-on-surface">{o.text}</p>
              <form action={removeOverride.bind(null, o.id)} className="mt-3">
                <button
                  type="submit"
                  className="text-xs font-semibold text-on-surface-variant underline hover:text-on-surface"
                >
                  Remove
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      <AddCustomExpectationForm childId={child.id} subjectId={subject.id} subjectName={subject.name} />
    </main>
  );
}
