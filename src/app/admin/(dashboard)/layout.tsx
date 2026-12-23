import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import { logoutAdminAction } from "@/lib/actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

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
          <Link href="/admin/accounts" className="text-on-surface hover:text-primary">
            Accounts
          </Link>
        </nav>

        <div className="mt-auto flex flex-col gap-2">
          <span className="truncate text-xs text-on-surface-variant">{session.admin.email}</span>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="text-xs font-semibold text-on-surface-variant hover:text-primary"
            >
              Log out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}
