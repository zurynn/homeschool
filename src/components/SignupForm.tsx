"use client";

import { useActionState } from "react";
import { signUpParent } from "@/lib/actions";

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signUpParent, undefined);

  return (
    <form action={formAction} className="flex flex-col">
      <div className="mb-5">
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-on-surface">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mb-5">
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-on-surface">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className="min-h-12 w-full rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none"
        />
      </div>

      {state?.error && <p className="mb-4 text-sm text-error">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="min-h-14 w-full rounded-md bg-primary text-base font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Creating your family's Zurynn…" : "Start your family's Zurynn"}
      </button>
    </form>
  );
}
