import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Play, FileText } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// CustomSubject is deliberately "no worksheet or grading structure" (see
// CLAUDE.md) — this is a read-only view of its resources, not a worksheet
// flow like /kid/[subject].
export default async function KidCustomSubjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.child) redirect("/home");

  const subject = await prisma.customSubject.findUnique({
    where: { id },
    include: { resources: true, children: { select: { id: true } } },
  });
  if (!subject || subject.parentId !== session.parentId) notFound();

  const visibleToThisChild =
    subject.children.length === 0 || subject.children.some((c) => c.id === session.child!.id);
  if (!visibleToThisChild) notFound();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
      <div>
        <Link
          href="/kid"
          className="text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-on-surface">
          {subject.name}
        </h1>
        {subject.description && (
          <p className="mt-1 text-sm text-on-surface-variant">{subject.description}</p>
        )}
      </div>

      {subject.resources.length === 0 ? (
        <p className="text-sm text-on-surface-variant">Nothing here yet — check back soon!</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {subject.resources.map((resource) =>
            resource.type === "VIDEO" ? (
              <li key={resource.id} className="rounded-xl bg-surface-container-lowest p-4 shadow-card">
                <a
                  href={resource.url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  <Play size={14} strokeWidth={2} aria-hidden />
                  {resource.title}
                </a>
              </li>
            ) : (
              <li key={resource.id} className="rounded-xl bg-surface-container-lowest p-4 shadow-card">
                <details>
                  <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-primary">
                    <FileText size={14} strokeWidth={2} aria-hidden />
                    {resource.title}
                  </summary>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-on-surface-variant">
                    {resource.body}
                  </p>
                </details>
              </li>
            ),
          )}
        </ul>
      )}
    </main>
  );
}
