"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { loginChildAction } from "@/lib/actions";

type Child = { id: string; name: string; grade: number };

const AVATAR_COLORS = ["var(--meadow)", "var(--sky)", "var(--coral)", "var(--waypoint)"];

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
        className="rounded-sm border-[1.5px] border-rule bg-white px-3 py-2.5 text-center text-sm text-ink focus:border-waypoint focus:outline-none"
      />
      {state?.error && <p className="text-xs text-coral">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-pill bg-sun py-2.5 text-sm font-bold text-[#4A2600] transition-opacity disabled:opacity-60"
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
      <p className="text-sm text-slate">
        No child profiles yet.{" "}
        <Link href="/children/new" className="font-bold text-waypoint hover:underline">
          Add one
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {childProfiles.map((child, i) => (
        <div
          key={child.id}
          className="rounded-md border border-rule bg-white p-5 text-center"
        >
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full font-bold text-white"
            style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
          >
            {child.name.charAt(0).toUpperCase()}
          </div>
          <p className="mb-1 font-display text-[15px] font-semibold">{child.name}</p>
          <p className="mb-4 text-xs text-slate">Grade {child.grade}</p>
          {selected?.id === child.id ? (
            <ChildPinForm childId={child.id} name={child.name} />
          ) : (
            <button
              onClick={() => setSelected(child)}
              className="rounded-pill border-[1.5px] border-rule px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-sun"
            >
              Select
            </button>
          )}
          <Link
            href={`/children/${child.id}/curriculum`}
            className="mt-3 block text-xs font-semibold text-slate underline hover:text-ink"
          >
            Curriculum
          </Link>
        </div>
      ))}
    </div>
  );
}
