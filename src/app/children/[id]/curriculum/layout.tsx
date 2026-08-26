import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CurriculumSidebarNav } from "@/components/CurriculumSidebarNav";

// Deterministic per-child avatar color (not list-index-based like
// ChildPicker, since this sidebar only ever shows one child at a time).
const AVATAR_COLORS = ["var(--meadow)", "var(--sky)", "var(--coral)", "var(--waypoint)"];
function avatarColorFor(id: string) {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export default async function ChildCurriculumLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const [child, subjects] = await Promise.all([
    prisma.child.findUnique({ where: { id } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
  ]);
  if (!child || child.parentId !== session.parentId) redirect("/home");

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="flex w-64 flex-shrink-0 flex-col gap-6 border-r border-rule bg-white p-6">
        <div className="font-display text-lg font-bold">
          Zurynn<span className="text-waypoint">.</span>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-rule p-3">
          <div
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-bold text-white"
            style={{ background: avatarColorFor(child.id) }}
          >
            {child.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{child.name}</p>
            <p className="text-xs text-slate">Grade {child.grade}</p>
          </div>
        </div>

        <CurriculumSidebarNav childId={child.id} subjects={subjects} />

        <div className="mt-auto flex flex-col gap-3">
          {/* Placeholder — no lesson content exists yet to resume (Phase 5).
              Rendered for visual completeness only, intentionally not a link. */}
          <button
            type="button"
            disabled
            className="w-full cursor-default rounded-pill bg-ink px-4 py-2.5 text-sm font-bold text-white opacity-90"
          >
            Resume Lesson
          </button>
          <Link href="/home" className="text-xs font-semibold text-slate hover:text-ink">
            Settings
          </Link>
        </div>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}
