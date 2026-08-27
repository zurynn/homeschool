import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceList } from "@/components/ResourceList";
import { AddResourceForm } from "@/components/AddResourceForm";

export default async function AdminSubjectResourcesPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const session = await getSession();
  if (!session || session.childId || session.parent.role !== "ADMIN") redirect("/home");

  const subject = await prisma.subject.findUnique({ where: { slug: subjectSlug } });
  if (!subject) notFound();

  const expectations = await prisma.curriculumExpectation.findMany({
    where: { subjectId: subject.id },
    orderBy: [{ grade: "asc" }, { strand: "asc" }, { code: "asc" }],
    include: { resources: true },
  });

  const byGrade = new Map<number, typeof expectations>();
  for (const exp of expectations) {
    byGrade.set(exp.grade, [...(byGrade.get(exp.grade) ?? []), exp]);
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-8 py-10">
      <div>
        <Link
          href="/admin/resources"
          className="text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-on-surface">
          {subject.name}
        </h1>
      </div>

      {expectations.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          No {subject.name} expectations exist yet.
        </p>
      ) : (
        Array.from(byGrade.entries()).map(([grade, exps]) => (
          <div key={grade} className="flex flex-col gap-4">
            <h2 className="font-display text-lg font-semibold text-on-surface">Grade {grade}</h2>
            <div className="flex flex-col gap-3">
              {exps.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-xl bg-surface-container-lowest p-5 shadow-card"
                >
                  <p className="mb-2 text-xs font-semibold text-on-surface-variant">
                    {exp.strand} · {exp.code}
                  </p>
                  <p className="mb-3 text-sm text-on-surface">{exp.description}</p>
                  <details>
                    <summary className="cursor-pointer text-xs font-semibold text-on-surface-variant hover:text-on-surface">
                      Resources ({exp.resources.length})
                    </summary>
                    <div className="mt-2">
                      <ResourceList
                        resources={exp.resources}
                        currentParentId={session.parentId}
                        isAdmin
                      />
                      <AddResourceForm curriculumExpectationId={exp.id} asAdmin />
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </main>
  );
}
