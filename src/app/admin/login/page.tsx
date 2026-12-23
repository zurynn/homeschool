import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-8 py-12">
      <div className="w-full max-w-[380px] rounded-xl bg-surface-container-lowest p-8 shadow-card">
        <div className="mb-6 font-display text-lg font-bold text-primary">Zurynn Admin</div>
        <h1 className="mb-2 font-display text-2xl font-semibold text-on-surface">Admin sign in</h1>
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          Curate the shared curriculum library and manage parent accounts.
        </p>

        {reset === "1" && (
          <p role="status" className="mb-5 text-sm font-semibold text-brand-green">
            Your password has been changed. Log in with your new password.
          </p>
        )}
        <AdminLoginForm />
      </div>
    </div>
  );
}
