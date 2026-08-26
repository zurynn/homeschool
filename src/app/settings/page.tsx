import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { updateRequireLoginBeforePicker } from "@/lib/actions";
import { prisma } from "@/lib/prisma";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  const parent = await prisma.parent.findUniqueOrThrow({ where: { id: session.parentId } });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 bg-surface px-6 py-10">
      <div>
        <Link href="/home" className="text-sm font-semibold text-on-surface-variant hover:text-primary">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-on-surface">
          Parent Settings
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">{parent.email}</p>
      </div>

      <div
        className="rounded-xl bg-surface-container-lowest p-6"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <h2 className="mb-1 font-display text-base font-semibold text-on-surface">
          Skip the password on this device
        </h2>
        <p className="mb-4 text-sm text-on-surface-variant">
          When enabled, a device that&apos;s already signed in as you goes straight to the child
          picker without asking for your password again — your kids will still need their PIN.
        </p>
        <form action={updateRequireLoginBeforePicker} className="flex items-center gap-3">
          <input
            id="requireLogin"
            name="requireLogin"
            type="checkbox"
            defaultChecked={parent.requireLoginBeforePicker}
            className="h-4 w-4 accent-primary"
          />
          <label htmlFor="requireLogin" className="text-sm text-on-surface">
            Require my password before the child picker
          </label>
          <button
            type="submit"
            className="ml-auto rounded-md border-2 border-outline px-4 py-2 text-sm font-bold text-on-surface hover:border-primary hover:text-primary"
          >
            Save
          </button>
        </form>
      </div>
    </main>
  );
}
