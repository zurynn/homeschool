import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";
import { KidSidebarNav } from "@/components/KidSidebarNav";

// Deterministic per-child avatar color — same helper/color set as the
// parent curriculum sidebar (children/[id]/curriculum/layout.tsx).
const AVATAR_COLORS = [
  "var(--primary)",
  "var(--secondary)",
  "var(--tertiary)",
  "var(--brand-green)",
  "var(--accent-purple)",
];
function avatarColorFor(id: string) {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export default async function KidLayout({ children }: { children: React.ReactNode }) {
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
  const subjectItems = subjects
    .map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      count: s.expectations.length + (addedCountBySubject.get(s.id) ?? 0),
    }))
    .filter((s) => s.count > 0);
  const customSubjectItems = customSubjects.map((s) => ({
    id: s.id,
    name: s.name,
    count: s.resources.length,
  }));

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="flex w-64 flex-shrink-0 flex-col gap-6 border-r border-outline-variant bg-surface-container-lowest p-6">
        <div className="font-display text-lg font-bold text-primary">Zurynn</div>

        <div className="flex items-center gap-3 rounded-md border border-outline-variant p-3">
          <div
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-bold text-white"
            style={{ background: avatarColorFor(session.child.id) }}
          >
            {session.child.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-on-surface">{session.child.name}</p>
            <p className="text-xs text-on-surface-variant">Grade {session.child.grade}</p>
          </div>
        </div>

        <KidSidebarNav subjects={subjectItems} customSubjects={customSubjectItems} />

        <div className="mt-auto">
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-xs font-semibold text-on-surface-variant hover:text-primary"
            >
              Switch profile
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}
