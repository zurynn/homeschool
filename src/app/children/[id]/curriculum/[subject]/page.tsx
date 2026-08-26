import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { removeOverride } from "@/lib/curriculum-actions";
import { AddCustomExpectationForm } from "@/components/AddCustomExpectationForm";
import { ExpectationCard } from "@/components/ExpectationCard";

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

  const [expectations, overrides] = await Promise.all([
    prisma.curriculumExpectation.findMany({
      where: { subjectId: subject.id, grade: child.grade },
      orderBy: [{ strand: "asc" }, { code: "asc" }],
      include: { resources: true },
    }),
    prisma.childCurriculumOverride.findMany({ where: { childId: child.id } }),
  ]);

  const skippedIds = new Set(
    overrides.filter((o) => o.type === "SKIP").map((o) => o.baseExpectationId),
  );
  const replacements = new Map(
    overrides
      .filter((o) => o.type === "REPLACE")
      .map((o) => [o.baseExpectationId, { id: o.id, text: o.text ?? "" }]),
  );
  const added = overrides.filter((o) => o.type === "ADD" && o.subjectId === subject.id);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-8 py-10">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-on-surface">{subject.name}</h1>
      </div>

      {expectations.length === 0 && added.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          No {subject.name} expectations for Grade {child.grade} yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {expectations.map((exp, index) => (
            <ExpectationCard
              key={exp.id}
              childId={child.id}
              expectation={exp}
              skipped={skippedIds.has(exp.id)}
              replacement={replacements.get(exp.id) ?? null}
              currentParentId={session.parentId}
              index={index}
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
