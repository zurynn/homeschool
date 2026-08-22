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
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Who&apos;s learning today?</h1>
        <form action={logoutAction}>
          <button type="submit" className="text-sm text-gray-500 underline">
            Sign out ({parent.email})
          </button>
        </form>
      </div>

      <ChildPicker childProfiles={children} />

      <div className="flex items-center justify-between border-t pt-4 text-sm">
        <Link href="/children/new" className="underline">
          + Add a child
        </Link>
        <form action={updateRequireLoginBeforePicker} className="flex items-center gap-2">
          <input
            id="requireLogin"
            name="requireLogin"
            type="checkbox"
            defaultChecked={parent.requireLoginBeforePicker}
          />
          <label htmlFor="requireLogin">Require my password before this screen</label>
          <button type="submit" className="rounded border px-2 py-1">
            Save
          </button>
        </form>
      </div>
    </main>
  );
}
