"use client";

import { useActionState } from "react";
import { signUpParent } from "@/lib/actions";

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signUpParent, undefined);

  return (
    <form action={formAction} className="flex flex-col">
      <div className="mb-5">
        <label htmlFor="email" className="mb-1.5 block text-[13px] font-bold text-ink">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3.5 py-3 text-[14.5px] text-ink placeholder:text-[#A7ADB9] focus:border-waypoint focus:outline-none"
        />
      </div>

      <div className="mb-5">
        <label htmlFor="password" className="mb-1.5 block text-[13px] font-bold text-ink">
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
          className="w-full rounded-sm border-[1.5px] border-rule bg-white px-3.5 py-3 text-[14.5px] text-ink placeholder:text-[#A7ADB9] focus:border-waypoint focus:outline-none"
        />
      </div>

      {state?.error && <p className="mb-4 text-[13px] text-coral">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-pill bg-ink py-3.5 text-[14.5px] font-bold text-white transition-colors hover:bg-[#33405a] disabled:opacity-60"
      >
        {pending ? "Creating your family's Zurynn…" : "Start your family's Zurynn"}
      </button>
    </form>
  );
}
