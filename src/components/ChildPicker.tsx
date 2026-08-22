"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { loginChildAction } from "@/lib/actions";

type Child = { id: string; name: string; grade: number };

function ChildPinForm({ childId, name }: { childId: string; name: string }) {
  const boundAction = loginChildAction.bind(null, childId);
  const [state, formAction, pending] = useActionState(boundAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input
        name="pin"
        type="password"
        inputMode="numeric"
        pattern="\d{4,6}"
        placeholder="PIN"
        required
        autoFocus
        className="rounded border px-3 py-2 text-center"
      />
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-3 py-2 text-sm text-white disabled:opacity-50"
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
      <p className="text-sm text-gray-600">
        No child profiles yet.{" "}
        <Link href="/children/new" className="underline">
          Add one
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {childProfiles.map((child) => (
        <div key={child.id} className="rounded border p-4 text-center">
          <p className="mb-2 font-medium">{child.name}</p>
          <p className="mb-3 text-xs text-gray-500">Grade {child.grade}</p>
          {selected?.id === child.id ? (
            <ChildPinForm childId={child.id} name={child.name} />
          ) : (
            <button
              onClick={() => setSelected(child)}
              className="rounded border px-3 py-2 text-sm"
            >
              Select
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
