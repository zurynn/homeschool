import Link from "next/link";
import { requestParentPasswordReset } from "@/lib/password-reset";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-8 py-12">
      <div className="w-full max-w-[380px] rounded-xl bg-surface-container-lowest p-8 shadow-card">
        <h1 className="mb-2 font-display text-2xl font-semibold text-on-surface">
          Reset your password
        </h1>
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          Enter the email on your Zurynn account and we&apos;ll send you a link to reset your
          password.
        </p>

        <ForgotPasswordForm action={requestParentPasswordReset} />

        <p className="mt-7 text-center text-sm text-on-surface-variant">
          <Link href="/login" className="font-bold text-primary hover:underline">
            ← Back to log in
          </Link>
        </p>
      </div>
    </div>
  );
}
