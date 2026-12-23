import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div className="relative flex flex-none flex-col justify-between overflow-hidden px-7 py-9 text-white md:w-[44%] md:min-h-screen md:px-14 md:py-13">
        <Image
          src="/images/subjects/language-writing-coloring.jpg"
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(155deg, var(--primary) 10%, var(--secondary) 115%)",
            mixBlendMode: "multiply",
            opacity: 0.86,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(0deg, rgba(20,15,5,0.55) 0%, rgba(20,15,5,0.05) 45%, rgba(20,15,5,0.25) 100%)",
          }}
        />

        <div className="relative z-10 font-display text-xl font-bold">Zurynn</div>

        <div className="relative z-10 max-w-[380px]">
          <h1 className="mb-3.5 font-display text-[40px] font-bold leading-[1.2] tracking-[-0.02em]">
            Welcome back.
          </h1>
          <p className="text-lg leading-[1.6] text-white/88">
            Your family&apos;s plan remembers exactly where you left off — for you, and for
            them.
          </p>
        </div>

        <div className="relative z-10 text-sm text-white/75">
          No ads · Nothing about your kids for sale · Ever
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-surface px-8 py-12">
        <div className="w-full max-w-[380px]">
          <h2 className="mb-2.5 font-display text-2xl font-semibold">
            Log in to Zurynn Homeschooler
          </h2>
          <p className="mb-9 text-base leading-relaxed text-on-surface-variant">
            Your family&apos;s dashboard — progress, plans, and every kid in one place.
          </p>

          {reset === "1" && (
            <p role="status" className="mb-5 text-sm font-semibold text-brand-green">
              Your password has been changed. Log in with your new password.
            </p>
          )}
          <LoginForm />

          <p className="mt-7 text-center text-sm text-on-surface-variant">
            New to Zurynn?{" "}
            <Link href="/signup" className="font-bold text-primary hover:underline">
              Start your family&apos;s Zurynn →
            </Link>
          </p>
          <p className="mt-3.5 text-center text-sm text-on-surface-variant">
            Just here to play?{" "}
            <Link
              href="/api/auto-login"
              className="font-semibold text-on-surface-variant underline decoration-outline-variant hover:text-on-surface"
            >
              Enter your PIN →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
