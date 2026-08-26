import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";

export default async function KidPage() {
  const session = await getSession();
  if (!session?.child) redirect("/home");

  const [subjects, customSubjects, addedOverrides] = await Promise.all([
    prisma.subject.findMany({
      orderBy: { name: "asc" },
      include: {
        expectations: {
          where: { grade: session.child.grade },
          select: { id: true },
        },
      },
    }),
    prisma.customSubject.findMany({
      where: {
        parentId: session.parentId,
        OR: [{ children: { none: {} } }, { children: { some: { id: session.child.id } } }],
      },
      orderBy: { name: "asc" },
      include: { resources: { select: { id: true } } },
    }),
    // ADD-type overrides can put content in a subject with zero base
    // expectations (e.g. Core French) — without counting these, that
    // subject's tile would never appear even though /kid/[subject] has
    // something to show.
    prisma.childCurriculumOverride.findMany({
      where: { childId: session.child.id, type: "ADD" },
      select: { subjectId: true },
    }),
  ]);
  const addedCountBySubject = new Map<string, number>();
  for (const o of addedOverrides) {
    if (!o.subjectId) continue;
    addedCountBySubject.set(o.subjectId, (addedCountBySubject.get(o.subjectId) ?? 0) + 1);
  }
  const subjectsWithCounts = subjects.map((s) => ({
    ...s,
    totalCount: s.expectations.length + (addedCountBySubject.get(s.id) ?? 0),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <nav className="flex items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-6 py-4">
        <div className="font-display text-xl font-bold text-primary">Zurynn</div>
        <form action={logoutAction}>
          <button type="submit" className="text-sm font-semibold text-primary hover:underline">
            Switch profile
          </button>
        </form>
      </nav>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-on-primary">
            {session.child.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-on-surface">
              Welcome back, {session.child.name}!
            </h1>
            <p className="text-sm text-on-surface-variant">
              Grade {session.child.grade} — pick a subject to start.
            </p>
          </div>
        </div>

        {subjectsWithCounts.every((s) => s.totalCount === 0) && customSubjects.length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            Nothing here yet — check back soon!
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {subjectsWithCounts
              .filter((s) => s.totalCount > 0)
              .map((s) => (
                <Link
                  key={s.id}
                  href={`/kid/${s.slug}`}
                  className="rounded-xl bg-surface-container-lowest p-5 shadow-card transition-shadow hover:shadow-active"
                >
                  <p className="font-display text-base font-semibold text-on-surface">{s.name}</p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    {s.totalCount} to explore
                  </p>
                </Link>
              ))}
            {customSubjects.map((s) => (
              <Link
                key={s.id}
                href={`/kid/custom/${s.id}`}
                className="rounded-xl bg-surface-container-lowest p-5 shadow-card transition-shadow hover:shadow-active"
              >
                <p className="font-display text-base font-semibold text-on-surface">{s.name}</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  {s.resources.length} to check out
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
