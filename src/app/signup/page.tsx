import Link from "next/link";
import { SignupForm } from "@/components/SignupForm";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div
        className="relative flex flex-none flex-col justify-between overflow-hidden px-7 py-9 text-white md:w-[44%] md:px-14 md:py-13"
        style={{
          background: "radial-gradient(120% 130% at 15% 0%, var(--secondary), var(--primary) 65%)",
        }}
      >
        <div className="relative z-10 font-display text-xl font-bold">Zurynn</div>

        <div className="relative z-10 max-w-[360px]">
          <h1 className="mb-3.5 font-display text-[36px] font-bold leading-[1.2] tracking-[-0.02em]">
            A calmer way to homeschool.
          </h1>
          <p className="text-lg leading-[1.6] text-white/85">
            One dashboard for your whole family, built from real Ontario curriculum
            expectations.
          </p>
        </div>

        <div className="relative z-10 text-sm text-white/70">
          No ads · Nothing about your kids for sale · Ever
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-surface px-8 py-12">
        <div className="w-full max-w-[380px]">
          <h2 className="mb-2 font-display text-2xl font-semibold">
            Start your family&apos;s Zurynn
          </h2>
          <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
            Create your parent account — you&apos;ll add each child&apos;s profile next.
          </p>

          <SignupForm />

          <p className="mt-8 text-center text-sm text-on-surface-variant">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
