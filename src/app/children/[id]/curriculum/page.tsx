import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CurriculumDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const child = await prisma.child.findUnique({ where: { id } });
  if (!child || child.parentId !== session.parentId) redirect("/home");

  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: {
      expectations: {
        where: { grade: child.grade },
        select: { id: true },
      },
    },
  });

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-8 py-10">
      <div>
        <h1 className="font-display text-2xl font-semibold text-on-surface">
          {child.name}&apos;s curriculum
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Grade {child.grade} — pick a subject to see expectations, or change what you&apos;ve
          skipped, replaced, or added.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {subjects.map((s) => (
          <Link
            key={s.id}
            href={`/children/${child.id}/curriculum/${s.slug}`}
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
