"use client";

import { useActionState } from "react";
import type { ResetPasswordState } from "@/lib/password-reset";

export function ResetPasswordForm({
  action,
  token,
}: {
  action: (prev: ResetPasswordState, formData: FormData) => Promise<ResetPasswordState>;
  token: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="token" value={token} />

      <div className="mb-5">
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-on-surface">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="••••••••"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mb-5">
        <label
          htmlFor="confirmPassword"
          className="mb-1.5 block text-sm font-bold text-on-surface"
        >
          Confirm new password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="••••••••"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none"
        />
      </div>

      {state?.error && <p className="mb-4 text-sm text-error">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="min-h-14 w-full rounded-md bg-primary text-base font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}
