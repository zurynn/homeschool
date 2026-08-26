import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CurriculumSidebarNav } from "@/components/CurriculumSidebarNav";

// Deterministic per-child avatar color (not list-index-based like
// ChildPicker, since this sidebar only ever shows one child at a time).
const AVATAR_COLORS = [
  "var(--primary)",
  "var(--secondary)",
  "var(--tertiary)",
  "var(--brand-green)",
  "var(--accent-purple)",
];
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

  const inProgressWorksheet = await prisma.worksheet.findFirst({
    where: { childId: child.id, status: "READY" },
    orderBy: { createdAt: "desc" },
    include: { curriculumExpectation: { include: { subject: true } } },
  });

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="flex w-64 flex-shrink-0 flex-col gap-6 border-r border-outline-variant bg-surface-container-lowest p-6">
        <div className="font-display text-lg font-bold text-primary">Zurynn</div>

        <div className="flex items-center gap-3 rounded-md border border-outline-variant p-3">
          <div
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-bold text-white"
            style={{ background: avatarColorFor(child.id) }}
          >
            {child.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-on-surface">{child.name}</p>
            <p className="text-xs text-on-surface-variant">Grade {child.grade}</p>
          </div>
        </div>

        <CurriculumSidebarNav childId={child.id} subjects={subjects} />

        <div className="mt-auto flex flex-col gap-3">
          {inProgressWorksheet && (
            <Link
              href={`/worksheets/${inProgressWorksheet.id}`}
              className="flex min-h-14 w-full items-center justify-center rounded-md bg-primary px-4 text-center text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
            >
              Resume: {inProgressWorksheet.curriculumExpectation.subject.name}
            </Link>
          )}
          <Link
            href="/settings"
            className="text-xs font-semibold text-on-surface-variant hover:text-primary"
          >
            Settings
          </Link>
        </div>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}
