"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { loginChildAction } from "@/lib/actions";

type Child = { id: string; name: string; grade: number };

const AVATAR_COLORS = [
  "var(--primary)",
  "var(--secondary)",
  "var(--tertiary)",
  "var(--brand-green)",
  "var(--accent-purple)",
];

function ChildPinForm({ childId, name }: { childId: string; name: string }) {
  const boundAction = loginChildAction.bind(null, childId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-2.5">
      <input
        name="pin"
        type="password"
        inputMode="numeric"
        pattern="\d{4,6}"
        placeholder="PIN"
        required
        autoFocus
        className="min-h-12 rounded-md border-[1.5px] border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-center text-base text-on-surface focus:border-primary focus:outline-none"
      />
      {state?.error && <p className="text-xs text-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="min-h-14 rounded-md bg-primary text-sm font-bold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? "Checking…" : `Continue as ${name}`}
      </button>
    </form>
  );
}

export function ChildPicker({ childProfiles }: { childProfiles: Child[] }) {
  const [selected, setSelected] = useState<Child | null>(null);

  if (childProfiles.length === 0) {
    return (
      <p className="text-sm text-on-surface-variant">
        No child profiles yet.{" "}
        <Link href="/children/new" className="font-bold text-primary hover:underline">
          Add one
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {childProfiles.map((child, i) => (
        <div
          key={child.id}
          className="flex flex-col items-center rounded-xl bg-surface-container-lowest p-6 text-center"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div
            className="mb-3 flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white"
            style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
          >
            {child.name.charAt(0).toUpperCase()}
          </div>
          <p className="mb-2 font-display text-lg font-semibold text-on-surface">{child.name}</p>
          <span className="mb-4 rounded-pill bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            Grade {child.grade}
          </span>

          <div className="w-full">
            {selected?.id === child.id ? (
              <ChildPinForm childId={child.id} name={child.name} />
            ) : (
              <button
                onClick={() => setSelected(child)}
                className="min-h-14 w-full rounded-md bg-primary text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
              >
                Select {child.name}
              </button>
            )}
          </div>

          <Link
            href={`/children/${child.id}/curriculum`}
            className="mt-3 flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Curriculum
            <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
          </Link>
        </div>
      ))}
    </div>
  );
}
