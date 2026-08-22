import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { addChildAction } from "@/lib/actions";
import { NewChildForm } from "@/components/NewChildForm";

export default async function NewChildPage() {
  const session = await getSession();
  if (!session || session.childId) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Add a child</h1>
      <NewChildForm action={addChildAction} />
    </main>
  );
}
