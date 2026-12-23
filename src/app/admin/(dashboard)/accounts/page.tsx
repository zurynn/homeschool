import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { setParentStatus } from "@/lib/admin-actions";

export default async function AdminAccountsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const parents = await prisma.parent.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { children: true } } },
  });

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-8 py-10">
      <div>
        <h1 className="font-display text-2xl font-semibold text-on-surface">Accounts</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          {parents.length} parent account{parents.length === 1 ? "" : "s"}.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {parents.map((parent) => (
          <div
            key={parent.id}
            className="flex items-center justify-between gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-card"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-on-surface">{parent.email}</p>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                Joined {parent.createdAt.toLocaleDateString()} · {parent._count.children} child
                {parent._count.children === 1 ? "" : "ren"}
              </p>
            </div>

            <div className="flex flex-shrink-0 items-center gap-3">
              <span
                className={`rounded-pill px-2.5 py-1 text-xs font-semibold ${
                  parent.status === "ACTIVE"
                    ? "bg-brand-green/10 text-brand-green"
                    : "bg-error-container text-on-error-container"
                }`}
              >
                {parent.status === "ACTIVE" ? "Active" : "Suspended"}
              </span>
              <form
                action={setParentStatus.bind(
                  null,
                  parent.id,
                  parent.status === "ACTIVE" ? "DISABLED" : "ACTIVE",
                )}
              >
                <button
                  type="submit"
                  className="text-xs font-semibold text-on-surface-variant underline hover:text-error"
                >
                  {parent.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
