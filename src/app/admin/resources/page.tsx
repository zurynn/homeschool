import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminResourcesPage() {
  const session = await getSession();
  if (!session || session.childId || session.parent.role !== "ADMIN") redirect("/home");

  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: { expectations: { select: { id: true } } },
  });

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-8 py-10">
      <div>
        <h1 className="font-display text-2xl font-semibold text-on-surface">Resources</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Pick a subject to manage video links and lesson plan notes across every grade.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {subjects.map((s) => (
          <Link
            key={s.id}
            href={`/admin/resources/${s.slug}`}
            className="rounded-xl bg-surface-container-lowest p-5 shadow-card transition-shadow hover:shadow-active"
          >
            <p className="font-display text-base font-semibold text-on-surface">{s.name}</p>
            <p className="mt-1 text-xs text-on-surface-variant">
              {s.expectations.length} expectation{s.expectations.length === 1 ? "" : "s"}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
