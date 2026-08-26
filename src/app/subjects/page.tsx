import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteCustomSubject } from "@/lib/curriculum-actions";
import { AddCustomSubjectForm } from "@/components/AddCustomSubjectForm";
import { AddResourceForm } from "@/components/AddResourceForm";
import { ResourceList } from "@/components/ResourceList";

export default async function SubjectsPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const [subjects, children] = await Promise.all([
    prisma.customSubject.findMany({
      where: { parentId: session.parentId },
      orderBy: { createdAt: "asc" },
      include: { children: { select: { id: true, name: true } }, resources: true },
    }),
    prisma.child.findMany({
      where: { parentId: session.parentId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 bg-surface px-6 py-10">
      <div>
        <Link href="/home" className="text-sm font-semibold text-on-surface-variant hover:text-primary">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-on-surface">Your subjects</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Skills-based learning outside the Ontario curriculum — cooking, music, faith
          study, whatever your family wants to track.
        </p>
      </div>

      {subjects.length === 0 ? (
        <p className="text-sm text-on-surface-variant">No custom subjects yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {subjects.map((s) => (
            <li key={s.id} className="rounded-xl bg-surface-container-lowest p-5 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-on-surface">{s.name}</p>
                  {s.description && (
                    <p className="mt-1 text-sm text-on-surface-variant">{s.description}</p>
                  )}
                  <p className="mt-2 text-xs font-semibold text-on-surface-variant">
                    {s.children.length === 0
                      ? "All kids"
                      : s.children.map((c) => c.name).join(", ")}
                  </p>
                </div>
                <form action={deleteCustomSubject.bind(null, s.id)} className="flex-shrink-0">
                  <button
                    type="submit"
                    className="text-xs font-semibold text-on-surface-variant underline hover:text-error"
                  >
                    Remove
                  </button>
                </form>
              </div>

              <details className="mt-3">
                <summary className="cursor-pointer text-xs font-semibold text-on-surface-variant hover:text-on-surface">
                  Resources ({s.resources.length})
                </summary>
                <div className="mt-2">
                  <ResourceList resources={s.resources} currentParentId={session.parentId} />
                  <AddResourceForm customSubjectId={s.id} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      <AddCustomSubjectForm childOptions={children} />
    </main>
  );
}
