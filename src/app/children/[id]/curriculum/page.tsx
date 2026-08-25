import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toggleSkipExpectation, removeOverride } from "@/lib/curriculum-actions";
import { AddCustomExpectationForm } from "@/components/AddCustomExpectationForm";
import { ReplaceExpectationForm } from "@/components/ReplaceExpectationForm";
import { AddResourceForm } from "@/components/AddResourceForm";
import { ResourceList } from "@/components/ResourceList";

export default async function ChildCurriculumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const child = await prisma.child.findUnique({ where: { id } });
  if (!child || child.parentId !== session.parentId) redirect("/home");

  const [subjects, overrides] = await Promise.all([
    prisma.subject.findMany({
      orderBy: { name: "asc" },
      include: {
        expectations: {
          where: { grade: child.grade },
          orderBy: [{ strand: "asc" }, { code: "asc" }],
          include: { resources: true },
        },
      },
    }),
    prisma.childCurriculumOverride.findMany({ where: { childId: child.id } }),
  ]);

  const skippedIds = new Set(
    overrides.filter((o) => o.type === "SKIP").map((o) => o.baseExpectationId),
  );
  const replacements = new Map(
    overrides.filter((o) => o.type === "REPLACE").map((o) => [o.baseExpectationId, o]),
  );
  const addedBySubject = new Map<string, typeof overrides>();
  for (const o of overrides.filter((o) => o.type === "ADD")) {
    const list = addedBySubject.get(o.subjectId!) ?? [];
    list.push(o);
    addedBySubject.set(o.subjectId!, list);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 bg-paper px-6 py-10">
      <div>
        <Link href="/home" className="text-sm font-semibold text-slate hover:text-ink">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold">
          {child.name}&apos;s curriculum
        </h1>
        <p className="mt-1 text-sm text-slate">
          Grade {child.grade} — Ontario expectations, plus anything you&apos;ve added or changed.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {subjects.map((subject) => {
          const added = addedBySubject.get(subject.id) ?? [];
          if (subject.expectations.length === 0 && added.length === 0) return null;

          return (
            <div key={subject.id} className="rounded-md border border-rule bg-white p-5">
              <h2 className="mb-3 font-display text-lg font-semibold">{subject.name}</h2>

              <ul className="flex flex-col gap-3">
                {subject.expectations.map((exp) => {
                  const skipped = skippedIds.has(exp.id);
                  const replacement = replacements.get(exp.id);

                  return (
                    <li
                      key={exp.id}
                      className={`border-b border-rule pb-3 last:border-0 last:pb-0 ${
                        skipped ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate">
                            {exp.strand} · {exp.code}
                          </p>
                          <p className={`mt-0.5 text-sm text-ink ${skipped ? "line-through" : ""}`}>
                            {replacement ? replacement.text : exp.description}
                          </p>
                          {replacement && (
                            <p className="mt-1 text-xs font-semibold text-waypoint">
                              Your version — original: {exp.description}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-shrink-0 gap-2">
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
                          <form action={toggleSkipExpectation.bind(null, child.id, exp.id)}>
                            <button
                              type="submit"
                              className="text-xs font-semibold text-slate underline hover:text-ink"
                            >
                              {skipped ? "Restore" : "Skip"}
                            </button>
                          </form>
                        </div>
                      </div>

                      <div className="mt-2 flex gap-4">
                        <details>
                          <summary className="cursor-pointer text-xs font-semibold text-slate hover:text-ink">
                            {replacement ? "Edit your version" : "Replace"}
                          </summary>
                          <ReplaceExpectationForm
                            childId={child.id}
                            expectationId={exp.id}
                            initialText={replacement?.text ?? exp.description}
                          />
                        </details>
                        <details>
                          <summary className="cursor-pointer text-xs font-semibold text-slate hover:text-ink">
                            Resources ({exp.resources.length})
                          </summary>
                          <div className="mt-2">
                            <ResourceList
                              resources={exp.resources}
                              currentParentId={session.parentId}
                            />
                            <AddResourceForm curriculumExpectationId={exp.id} />
                          </div>
                        </details>
                      </div>
                    </li>
                  );
                })}

                {added.map((o) => (
                  <li
                    key={o.id}
                    className="flex items-start justify-between gap-4 border-b border-rule pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-meadow">Added by you</p>
                      <p className="mt-0.5 text-sm text-ink">{o.text}</p>
                    </div>
                    <form action={removeOverride.bind(null, o.id)} className="flex-shrink-0">
                      <button
                        type="submit"
                        className="text-xs font-semibold text-slate underline hover:text-ink"
                      >
                        Remove
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <AddCustomExpectationForm
        childId={child.id}
        subjects={subjects.map((s) => ({ id: s.id, name: s.name }))}
      />
    </main>
  );
}
