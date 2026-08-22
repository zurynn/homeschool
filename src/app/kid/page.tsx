import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";

export default async function KidPage() {
  const session = await getSession();
  if (!session?.child) redirect("/");

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-2xl font-semibold">Welcome, {session.child.name}!</h1>
      <p className="text-sm text-gray-600">
        Grade {session.child.grade} — curriculum and worksheets land in later phases.
      </p>
      <form action={logoutAction}>
        <button type="submit" className="text-sm text-gray-500 underline">
          Switch profile / sign out
        </button>
      </form>
    </main>
  );
}
