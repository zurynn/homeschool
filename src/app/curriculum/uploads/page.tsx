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
  PENDING: "text-slate",
  PROCESSING: "text-waypoint",
  COMPLETE: "text-meadow",
  FAILED: "text-coral",
};

export default async function CurriculumUploadsPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const uploads = await prisma.curriculumUpload.findMany({
    where: { parentId: session.parentId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 bg-paper px-6 py-10">
      <div>
        <Link href="/home" className="text-sm font-semibold text-slate hover:text-ink">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold">Custom curriculum</h1>
        <p className="mt-1 text-sm text-slate">
          Upload a curriculum document — a different province, French Immersion, or anything
          else — and Claude adds its expectations to your library.
        </p>
      </div>

      {uploads.length === 0 ? (
        <p className="text-sm text-slate">No uploads yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {uploads.map((u) => (
            <li key={u.id} className="rounded-md border border-rule bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold">{u.sourceLabel}</p>
                  <p className="mt-0.5 text-xs text-slate">{u.fileName}</p>
                </div>
                <span className={`flex-shrink-0 text-xs font-semibold ${STATUS_COLOR[u.status]}`}>
                  {STATUS_LABEL[u.status]}
                </span>
              </div>
              {u.status === "COMPLETE" && (
                <p className="mt-2 text-xs text-slate">
                  {u.expectationsCreated} expectation{u.expectationsCreated === 1 ? "" : "s"}{" "}
                  added.
                  {u.errorMessage && ` ${u.errorMessage}`}
                </p>
              )}
              {u.status === "FAILED" && u.errorMessage && (
                <p className="mt-2 text-xs text-coral">{u.errorMessage}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <UploadCurriculumForm />
    </main>
  );
}
