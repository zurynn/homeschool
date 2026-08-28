import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveExpectation } from "@/lib/curriculum-query";
import { startWorksheet } from "@/lib/worksheet-actions";
import { generateCanonicalWorkedExample } from "@/lib/worked-example-actions";
import { PendingButton } from "@/components/PendingButton";
import { ChildResourceCard } from "@/components/ChildResourceCard";
import { VideoCarousel } from "@/components/VideoCarousel";

const buttonClassName =
  "flex w-full items-center justify-center gap-1.5 rounded-pill bg-primary px-4 py-2.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60";

export default async function KidTopicPage({
  params,
  searchParams,
}: {
  params: Promise<{ subject: string; topicId: string }>;
  searchParams: Promise<{ worksheetError?: string }>;
}) {
  const { subject: subjectSlug, topicId } = await params;
  const { worksheetError } = await searchParams;
  const session = await getSession();
  if (!session?.child) redirect("/home");

  const subject = await prisma.subject.findUnique({ where: { slug: subjectSlug } });
  if (!subject) notFound();

  const effective = await getEffectiveExpectation(session.child.id, topicId);
  if (!effective) notFound();
  const { expectation, effectiveText } = effective;
  if (expectation.subjectId !== subject.id) notFound();

  const [workedExamples, worksheet] = await Promise.all([
    prisma.workedExample.findMany({
      where: { curriculumExpectationId: topicId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.worksheet.findFirst({
      where: { childId: session.child.id, curriculumExpectationId: topicId },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const canonicalExample = workedExamples.find((e) => e.addedByParentId === null);
  const parentExamples = workedExamples.filter((e) => e.addedByParentId !== null);

  const videoResources = expectation.resources.filter((r) => r.type === "VIDEO");
  const otherResources = expectation.resources.filter((r) => r.type !== "VIDEO");

  const worksheetLabel = !worksheet
    ? "Start Practice Questions"
    : worksheet.status === "READY"
      ? "Continue Practice Questions"
      : `Review · ${worksheet.score}/${worksheet.totalQuestions}`;

  return (
    <main className="flex flex-col gap-8 px-6 py-10">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          href={`/kid/${subjectSlug}`}
          className="text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          ← Back
        </Link>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-primary">
          {expectation.strand} · {expectation.code}
        </p>
        <h1 className="font-display text-2xl font-semibold text-on-surface">{effectiveText}</h1>
      </div>

      {worksheetError && (
        <p className="mx-auto w-full max-w-3xl rounded-md bg-error-container px-4 py-3 text-sm text-on-error-container">
          Couldn&apos;t get your worksheet ready just now. Please try again in a moment.
        </p>
      )}

      {/* Wider than max-w-3xl (the rest of this page's text content) so a
          single video reads as more substantial/watchable than one boxed
          into a narrow reading-width column — but still capped, not fully
          unconstrained, so it doesn't dominate the page on a wide monitor. */}
      {videoResources.length > 0 && (
        <section className="mx-auto w-full max-w-4xl">
          <h2 className="mb-3 font-display text-lg font-semibold text-on-surface">Videos</h2>
          <VideoCarousel videos={videoResources} />
        </section>
      )}

      {otherResources.length > 0 && (
        <section className="mx-auto flex w-full max-w-3xl flex-col gap-3">
          <h2 className="font-display text-lg font-semibold text-on-surface">Resources</h2>
          {otherResources.map((resource) => (
            <div key={resource.id} className="rounded-xl bg-surface-container-lowest p-4 shadow-card">
              <ChildResourceCard resource={resource} />
            </div>
          ))}
        </section>
      )}

      <section className="mx-auto w-full max-w-3xl rounded-xl bg-surface-container-lowest p-5 shadow-card">
        <h2 className="mb-3 font-display text-lg font-semibold text-on-surface">Worked Example</h2>
        {canonicalExample ? (
          <div>
            <p className="mb-2 text-sm font-semibold text-on-surface">{canonicalExample.question}</p>
            <p className="whitespace-pre-wrap text-sm text-on-surface-variant">
              {canonicalExample.solution}
            </p>
          </div>
        ) : (
          <form action={generateCanonicalWorkedExample.bind(null, topicId)}>
            <PendingButton
              pendingLabel="Getting your example ready…"
              className="rounded-pill bg-primary px-4 py-2.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
            >
              Generate example
            </PendingButton>
          </form>
        )}

        {parentExamples.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-outline-variant pt-4">
            {parentExamples.map((example) => (
              <div key={example.id}>
                <p className="mb-1 text-xs font-semibold text-brand-green">From your parent</p>
                <p className="mb-2 text-sm font-semibold text-on-surface">{example.question}</p>
                <p className="whitespace-pre-wrap text-sm text-on-surface-variant">
                  {example.solution}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {worksheet ? (
        <Link href={`/worksheets/${worksheet.id}`} className={`mx-auto w-full max-w-3xl ${buttonClassName}`}>
          {worksheetLabel}
          <ArrowRight size={15} strokeWidth={2} aria-hidden />
        </Link>
      ) : (
        <form action={startWorksheet.bind(null, topicId)} className="mx-auto w-full max-w-3xl">
          <PendingButton pendingLabel="Getting your worksheet ready…" className={buttonClassName}>
            {worksheetLabel}
            <ArrowRight size={15} strokeWidth={2} aria-hidden />
          </PendingButton>
        </form>
      )}
    </main>
  );
}
