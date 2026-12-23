import Link from "next/link";
import { resetAdminPassword } from "@/lib/password-reset";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-8 py-12">
      <div className="w-full max-w-[380px] rounded-xl bg-surface-container-lowest p-8 shadow-card">
        <div className="mb-6 font-display text-lg font-bold text-primary">Zurynn Admin</div>
        <h1 className="mb-2 font-display text-2xl font-semibold text-on-surface">
          Set a new password
        </h1>

        {token ? (
          <>
            <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
              Choose a new password for your admin account.
            </p>
            <ResetPasswordForm action={resetAdminPassword} token={token} />
          </>
        ) : (
          <p className="text-sm text-error">
            This reset link is missing its token. Request a new one from{" "}
            <Link href="/admin/forgot-password" className="font-bold text-primary hover:underline">
              the reset page
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
