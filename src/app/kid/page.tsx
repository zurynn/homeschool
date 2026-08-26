import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";

export default async function KidPage() {
  const session = await getSession();
  if (!session?.child) redirect("/home");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-surface px-6 py-12 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-on-primary">
        {session.child.name.charAt(0).toUpperCase()}
      </div>
      <h1 className="font-display text-3xl font-semibold text-on-surface">
        Welcome back, {session.child.name}!
      </h1>
      <p className="max-w-xs text-base text-on-surface-variant">
        Grade {session.child.grade} — your lessons are still being built. Check back soon!
      </p>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-pill border-2 border-outline px-5 py-2.5 text-sm font-bold text-on-surface hover:border-primary hover:text-primary"
        >
          Switch profile
        </button>
      </form>
    </main>
  );
}
