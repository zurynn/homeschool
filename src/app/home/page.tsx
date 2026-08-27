import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Settings } from "lucide-react";
import { getSession, isDeviceAutoLoginEligible } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";
import { ChildPicker } from "@/components/ChildPicker";

export default async function HomePage() {
  const session = await getSession();

  if (session?.childId) {
    redirect("/kid");
  }

  if (!session) {
    if (await isDeviceAutoLoginEligible()) {
      redirect("/api/auto-login");
    }
    redirect("/login");
  }

  const [parent, children] = await Promise.all([
    prisma.parent.findUniqueOrThrow({ where: { id: session.parentId } }),
    prisma.child.findMany({
      where: { parentId: session.parentId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, grade: true },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <nav className="flex items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-6 py-4">
        <div className="font-display text-xl font-bold text-primary">Zurynn</div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-on-surface-variant">{parent.email}</span>
          <form action={logoutAction}>
            <button type="submit" className="font-semibold text-primary hover:underline">
              Sign out
            </button>
          </form>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <div
          className="rounded-xl p-8 md:p-10"
          style={{
            background: "linear-gradient(120deg, var(--surface-soft-purple), var(--surface))",
          }}
        >
          <h1 className="mb-6 font-display text-[32px] font-bold leading-[1.2] text-primary">
            Who&apos;s learning today?
          </h1>

          <ChildPicker childProfiles={children} />

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/50 pt-5 text-sm">
            <Link
              href="/children/new"
              className="flex items-center gap-1.5 font-semibold text-on-surface hover:text-primary"
            >
              <Plus size={16} strokeWidth={2.5} aria-hidden />
              Add a child
            </Link>
            <Link
              href="/settings"
              className="flex items-center gap-1.5 font-semibold text-on-surface hover:text-primary"
            >
              <Settings size={16} strokeWidth={2.5} aria-hidden />
              Parent Settings
            </Link>
          </div>
        </div>

        <div className="mt-6 flex gap-5 text-sm">
          <Link
            href="/subjects"
            className="font-semibold text-on-surface-variant hover:text-primary"
          >
            Subjects
          </Link>
          <Link
            href="/curriculum/uploads"
            className="font-semibold text-on-surface-variant hover:text-primary"
          >
            Custom curriculum
          </Link>
          {parent.role === "ADMIN" && (
            <Link
              href="/admin"
              className="font-semibold text-on-surface-variant hover:text-primary"
            >
              Admin
            </Link>
          )}
        </div>
      </main>

      <footer className="bg-inverse-surface px-6 py-6 text-inverse-on-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <span className="font-display text-base font-bold">Zurynn</span>
          <span className="text-xs opacity-70">
            © {new Date().getFullYear()} Zurynn Homeschooler. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
