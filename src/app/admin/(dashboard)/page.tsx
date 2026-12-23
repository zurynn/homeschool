import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminSession } from "@/lib/auth";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-8 py-10">
      <div>
        <h1 className="font-display text-2xl font-semibold text-on-surface">Admin dashboard</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Curate the shared library every family draws from.
        </p>
      </div>

      <Link
        href="/admin/resources"
        className="rounded-xl bg-surface-container-lowest p-5 shadow-card transition-shadow hover:shadow-active"
      >
        <p className="font-display text-base font-semibold text-on-surface">Resources</p>
        <p className="mt-1 text-xs text-on-surface-variant">
          Add vetted video links and lesson plan notes to curriculum expectations, visible to
          every family.
        </p>
      </Link>

      <Link
        href="/admin/accounts"
        className="rounded-xl bg-surface-container-lowest p-5 shadow-card transition-shadow hover:shadow-active"
      >
        <p className="font-display text-base font-semibold text-on-surface">Accounts</p>
        <p className="mt-1 text-xs text-on-surface-variant">
          View parent accounts and suspend or reactivate them.
        </p>
      </Link>
    </main>
  );
}
