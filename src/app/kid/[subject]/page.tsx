import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Play, FileText } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveExpectations } from "@/lib/curriculum-query";
import { startWorksheet } from "@/lib/worksheet-actions";
import { PendingButton } from "@/components/PendingButton";

const buttonClassName =
  "flex w-full items-center justify-center gap-1.5 rounded-pill bg-primary px-4 py-2.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60";

export default async function KidSubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ worksheetError?: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const { worksheetError } = await searchParams;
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

      {worksheetError && (
        <p className="rounded-md bg-error-container px-4 py-3 text-sm text-on-error-container">
          Couldn&apos;t get your worksheet ready just now. Please try again in a moment.
        </p>
      )}

      {visible.length === 0 && added.length === 0 ? (
        <p className="text-sm text-on-surface-variant">Nothing here yet — check back soon!</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {added.map((o) => (
            <div key={o.id} className="flex flex-col rounded-xl bg-surface-container-lowest p-5 shadow-card">
              <p className="mb-2 text-xs font-semibold text-brand-green">Added by your parent</p>
              <p className="text-sm text-on-surface">{o.text}</p>
            </div>
          ))}

          {visible.map(({ expectation, effectiveText }) => {
            const worksheet = latestByExpectation.get(expectation.id);
            const label = !worksheet
              ? "Start"
              : worksheet.status === "READY"
                ? "Continue"
                : `Review · ${worksheet.score}/${worksheet.totalQuestions}`;

            return (
              <div
                key={expectation.id}
                className="flex flex-col rounded-xl bg-surface-container-lowest p-5 shadow-card"
              >
                <p className="mb-3 text-sm text-on-surface">{effectiveText}</p>

                {expectation.resources.length > 0 && (
                  <ul className="mb-3 flex flex-col gap-1.5">
                    {expectation.resources.map((resource) =>
                      resource.type === "VIDEO" ? (
                        <li key={resource.id}>
                          <a
                            href={resource.url ?? "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            <Play size={13} strokeWidth={2} aria-hidden />
                            {resource.title}
                          </a>
                        </li>
                      ) : (
                        <li key={resource.id}>
                          <details>
                            <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary">
                              <FileText size={13} strokeWidth={2} aria-hidden />
                              {resource.title}
                            </summary>
                            <p className="mt-1 whitespace-pre-wrap text-xs text-on-surface-variant">
                              {resource.body}
                            </p>
                          </details>
                        </li>
                      ),
                    )}
                  </ul>
                )}

                {worksheet ? (
                  <Link href={`/worksheets/${worksheet.id}`} className={buttonClassName}>
                    {label}
                    <ArrowRight size={13} strokeWidth={2} aria-hidden />
                  </Link>
                ) : (
                  <form action={startWorksheet.bind(null, expectation.id)}>
                    <PendingButton pendingLabel="Getting your worksheet ready…" className={buttonClassName}>
                      {label}
                      <ArrowRight size={13} strokeWidth={2} aria-hidden />
                    </PendingButton>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
