import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UploadCurriculumForm } from "@/components/UploadCurriculumForm";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing…",
  COMPLETE: "Complete",
  FAILED: "Failed",
};

const STATUS_COLOR: Record<string, string> = {
  PENDING: "text-on-surface-variant",
  PROCESSING: "text-secondary",
  COMPLETE: "text-brand-green",
  FAILED: "text-error",
};

export default async function CurriculumUploadsPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const uploads = await prisma.curriculumUpload.findMany({
    where: { parentId: session.parentId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 bg-surface px-6 py-10">
      <div>
        <Link href="/home" className="text-sm font-semibold text-on-surface-variant hover:text-primary">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-on-surface">
          Custom curriculum
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Upload a curriculum document — a different province, French Immersion, or anything
          else — and Claude adds its expectations to your library.
        </p>
      </div>

      {uploads.length === 0 ? (
        <p className="text-sm text-on-surface-variant">No uploads yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {uploads.map((u) => (
            <li key={u.id} className="rounded-xl bg-surface-container-lowest p-5 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-on-surface">
                    {u.sourceLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-on-surface-variant">{u.fileName}</p>
                </div>
                <span className={`flex-shrink-0 text-xs font-semibold ${STATUS_COLOR[u.status]}`}>
                  {STATUS_LABEL[u.status]}
                </span>
              </div>
              {u.status === "COMPLETE" && (
                <p className="mt-2 text-xs text-on-surface-variant">
                  {u.expectationsCreated} expectation{u.expectationsCreated === 1 ? "" : "s"}{" "}
                  added.
                  {u.errorMessage && ` ${u.errorMessage}`}
                </p>
              )}
              {u.status === "FAILED" && u.errorMessage && (
                <p className="mt-2 text-xs text-error">{u.errorMessage}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <UploadCurriculumForm />
    </main>
  );
}
