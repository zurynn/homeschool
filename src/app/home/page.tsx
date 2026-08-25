import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession, isDeviceAutoLoginEligible } from "@/lib/auth";
import { logoutAction, updateRequireLoginBeforePicker } from "@/lib/actions";
import { prisma } from "@/lib/prisma";
import { ChildPicker } from "@/components/ChildPicker";

export default async function HomePage() {
  const session = await getSession();

  if (session?.childId) {
    redirect("/kid");
  }

  if (!session) {
    if (await isDeviceAutoLoginEligible()) {
      redirect("/api/auto-login");
    }
    redirect("/login");
  }

  const [parent, children] = await Promise.all([
    prisma.parent.findUniqueOrThrow({ where: { id: session.parentId } }),
    prisma.child.findMany({
      where: { parentId: session.parentId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, grade: true },
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 bg-paper px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-display text-lg font-bold">
            Zurynn<span className="text-waypoint">.</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold">Who&apos;s learning today?</h1>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="text-sm text-slate underline hover:text-ink">
            Sign out ({parent.email})
          </button>
        </form>
      </div>

      <ChildPicker childProfiles={children} />

      <div className="flex items-center justify-between border-t border-rule pt-5 text-sm">
        <div className="flex gap-4">
          <Link href="/children/new" className="font-semibold text-waypoint hover:underline">
            + Add a child
          </Link>
          <Link href="/subjects" className="font-semibold text-slate hover:text-ink">
            Subjects
          </Link>
          <Link href="/curriculum/uploads" className="font-semibold text-slate hover:text-ink">
            Custom curriculum
          </Link>
        </div>
        <form action={updateRequireLoginBeforePicker} className="flex items-center gap-2 text-slate">
          <input
            id="requireLogin"
            name="requireLogin"
            type="checkbox"
            defaultChecked={parent.requireLoginBeforePicker}
            className="accent-waypoint"
          />
          <label htmlFor="requireLogin">Require my password before this screen</label>
          <button
            type="submit"
            className="rounded-sm border border-rule px-2.5 py-1 font-semibold text-ink hover:border-waypoint"
          >
            Save
          </button>
        </form>
      </div>
    </main>
  );
}
