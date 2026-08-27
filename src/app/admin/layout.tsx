import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.childId || session.parent.role !== "ADMIN") redirect("/home");

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="flex w-56 flex-shrink-0 flex-col gap-6 border-r border-outline-variant bg-surface-container-lowest p-6">
        <div className="font-display text-lg font-bold text-primary">Zurynn Admin</div>

        <nav className="flex flex-col gap-3 text-sm font-semibold">
          <Link href="/admin" className="text-on-surface hover:text-primary">
            Dashboard
          </Link>
          <Link href="/admin/resources" className="text-on-surface hover:text-primary">
            Resources
          </Link>
        </nav>

        <Link
          href="/home"
          className="mt-auto text-xs font-semibold text-on-surface-variant hover:text-primary"
        >
          ← Back to Zurynn
        </Link>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}
