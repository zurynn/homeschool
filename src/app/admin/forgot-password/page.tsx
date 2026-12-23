import Link from "next/link";
import { requestAdminPasswordReset } from "@/lib/password-reset";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";

export default function AdminForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-8 py-12">
      <div className="w-full max-w-[380px] rounded-xl bg-surface-container-lowest p-8 shadow-card">
        <div className="mb-6 font-display text-lg font-bold text-primary">Zurynn Admin</div>
        <h1 className="mb-2 font-display text-2xl font-semibold text-on-surface">
          Reset your password
        </h1>
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          Enter your admin email and we&apos;ll send you a link to reset your password.
        </p>

        <ForgotPasswordForm action={requestAdminPasswordReset} />

        <p className="mt-7 text-center text-sm text-on-surface-variant">
          <Link href="/admin/login" className="font-bold text-primary hover:underline">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
