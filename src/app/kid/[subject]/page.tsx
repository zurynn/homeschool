import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveExpectations } from "@/lib/curriculum-query";
import { getSubjectIcon } from "@/lib/subject-icons";

function statusLabel(worksheet: { status: "READY" | "SUBMITTED"; score: number | null; totalQuestions: number } | undefined) {
  if (!worksheet) return { label: "Not Started", className: "bg-surface-container text-on-surface-variant" };
  if (worksheet.status === "SUBMITTED") {
    return {
      label: `Completed · ${worksheet.score}/${worksheet.totalQuestions}`,
      className: "bg-brand-green/10 text-brand-green",
    };
  }
  return { label: "In Progress", className: "bg-secondary/10 text-secondary" };
}

export default async function KidSubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const session = await getSession();
  if (!session?.child) redirect("/home");

  const subject = await prisma.subject.findUnique({ where: { slug: subjectSlug } });
  if (!subject) notFound();

  const [effective, added] = await Promise.all([
    getEffectiveExpectations(session.child.id, subject.id, session.child.grade),
    prisma.childCurriculumOverride.findMany({
      where: { childId: session.child.id, type: "ADD", subjectId: subject.id },
    }),
  ]);
  const visible = effective.filter((e) => !e.skipped);

  const latestWorksheets = await prisma.worksheet.findMany({
    where: {
      childId: session.child.id,
      curriculumExpectationId: { in: visible.map((e) => e.expectation.id) },
    },
    orderBy: { createdAt: "desc" },
  });
  const latestByExpectation = new Map<string, (typeof latestWorksheets)[number]>();
  for (const w of latestWorksheets) {
    if (!latestByExpectation.has(w.curriculumExpectationId)) {
      latestByExpectation.set(w.curriculumExpectationId, w);
    }
  }

  const SubjectIcon = getSubjectIcon(subject.slug);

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
      </div>

      {visible.length === 0 && added.length === 0 ? (
        <p className="text-sm text-on-surface-variant">Nothing here yet — check back soon!</p>
      ) : (
        <div className="flex flex-col gap-4">
          {added.map((o) => (
            <div key={o.id} className="rounded-xl bg-surface-container-lowest p-5 shadow-card">
              <p className="mb-2 text-xs font-semibold text-brand-green">Added by your parent</p>
              <p className="text-sm text-on-surface">{o.text}</p>
            </div>
          ))}

          {visible.map(({ expectation, effectiveText }) => {
            const worksheet = latestByExpectation.get(expectation.id);
            const status = statusLabel(worksheet);
            const picture = expectation.resources.find((r) => r.type === "IMAGE");

            return (
              <Link
                key={expectation.id}
                href={`/kid/${subject.slug}/${expectation.id}`}
                className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-card transition-shadow hover:shadow-active"
              >
                <div className="relative flex h-36 w-full items-center justify-center overflow-hidden bg-primary/10">
                  <span className="absolute left-3 top-3 rounded-pill bg-surface/90 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-primary shadow-card">
                    {expectation.strand}
                  </span>
                  {picture?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={picture.url}
                      alt={picture.description ?? expectation.description}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <SubjectIcon size={40} strokeWidth={1.5} className="text-primary" aria-hidden />
                  )}
                </div>
                <div className="p-5">
                  <span
                    className={`mb-2 inline-block rounded-pill px-2.5 py-1 text-xs font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                  <p className="text-sm text-on-surface">{effectiveText}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
