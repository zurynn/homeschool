import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";

export default async function KidPage() {
  const session = await getSession();
  if (!session?.child) redirect("/home");

  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: {
      expectations: {
        where: { grade: session.child.grade },
        select: { id: true },
      },
    },
  });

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

        {subjects.every((s) => s.expectations.length === 0) ? (
          <p className="text-sm text-on-surface-variant">
            Nothing here yet — check back soon!
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {subjects
              .filter((s) => s.expectations.length > 0)
              .map((s) => (
                <Link
                  key={s.id}
                  href={`/kid/${s.slug}`}
                  className="rounded-xl bg-surface-container-lowest p-5 shadow-card transition-shadow hover:shadow-active"
                >
                  <p className="font-display text-base font-semibold text-on-surface">{s.name}</p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    {s.expectations.length} to explore
                  </p>
                </Link>
              ))}
          </div>
        )}
      </main>
    </div>
  );
}
