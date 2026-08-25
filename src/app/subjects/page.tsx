import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteCustomSubject } from "@/lib/curriculum-actions";
import { AddCustomSubjectForm } from "@/components/AddCustomSubjectForm";

export default async function SubjectsPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const [subjects, children] = await Promise.all([
    prisma.customSubject.findMany({
      where: { parentId: session.parentId },
      orderBy: { createdAt: "asc" },
      include: { children: { select: { id: true, name: true } } },
    }),
    prisma.child.findMany({
      where: { parentId: session.parentId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 bg-paper px-6 py-10">
      <div>
        <Link href="/home" className="text-sm font-semibold text-slate hover:text-ink">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold">Your subjects</h1>
        <p className="mt-1 text-sm text-slate">
          Skills-based learning outside the Ontario curriculum — cooking, music, faith
          study, whatever your family wants to track.
        </p>
      </div>

      {subjects.length === 0 ? (
        <p className="text-sm text-slate">No custom subjects yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {subjects.map((s) => (
            <li
              key={s.id}
              className="flex items-start justify-between gap-4 rounded-md border border-rule bg-white p-5"
            >
              <div className="min-w-0">
                <p className="font-display text-base font-semibold">{s.name}</p>
                {s.description && <p className="mt-1 text-sm text-slate">{s.description}</p>}
                <p className="mt-2 text-xs font-semibold text-slate">
                  {s.children.length === 0
                    ? "All kids"
                    : s.children.map((c) => c.name).join(", ")}
                </p>
              </div>
              <form action={deleteCustomSubject.bind(null, s.id)} className="flex-shrink-0">
                <button
                  type="submit"
                  className="text-xs font-semibold text-slate underline hover:text-coral"
                >
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <AddCustomSubjectForm childOptions={children} />
    </main>
  );
}
