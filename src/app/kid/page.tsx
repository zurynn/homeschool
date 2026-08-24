import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";

export default async function KidPage() {
  const session = await getSession();
  if (!session?.child) redirect("/home");

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-12 text-center font-body-kid"
      style={{ background: "linear-gradient(180deg,#FFFDF8,#FFF3D6)" }}
    >
      <div
        className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white"
        style={{ background: "var(--sun)" }}
      >
        {session.child.name.charAt(0).toUpperCase()}
      </div>
      <h1 className="font-display-kid text-3xl font-semibold" style={{ color: "#8A4B00" }}>
        Let&apos;s go, {session.child.name}!
      </h1>
      <p className="max-w-xs text-[15px] text-[#5A3E1B]">
        Grade {session.child.grade} — your quests are still being built. Check back soon!
      </p>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-pill border-[1.5px] px-5 py-2.5 text-sm font-bold"
          style={{ borderColor: "#EFE0B8", color: "#8A4B00" }}
        >
          Switch profile
        </button>
      </form>
    </main>
  );
}
