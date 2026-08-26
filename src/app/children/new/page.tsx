import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { addChildAction } from "@/lib/actions";
import { NewChildForm } from "@/components/NewChildForm";

export default async function NewChildPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 bg-surface px-6 py-12">
      <Link href="/home" className="text-sm font-semibold text-on-surface-variant hover:text-primary">
        ← Back
      </Link>
      <div>
        <h1 className="mb-1 font-display text-2xl font-semibold text-on-surface">Add a child</h1>
        <p className="text-sm text-on-surface-variant">Set up a profile and PIN for your child.</p>
      </div>
      <NewChildForm action={addChildAction} />
    </main>
  );
}
