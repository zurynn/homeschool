import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

// Subject navigation now lives in the persistent sidebar (src/app/kid/layout.tsx)
// — this page is just the landing welcome state.
export default async function KidPage() {
  const session = await getSession();
  if (!session?.child) redirect("/home");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-on-primary">
        {session.child.name.charAt(0).toUpperCase()}
      </div>
      <h1 className="font-display text-2xl font-semibold text-on-surface">
        Welcome back, {session.child.name}!
      </h1>
      <p className="text-sm text-on-surface-variant">
        Grade {session.child.grade} — pick a subject from the sidebar to start.
      </p>
    </main>
  );
}
