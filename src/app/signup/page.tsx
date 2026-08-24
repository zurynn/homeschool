import Link from "next/link";
import { SignupForm } from "@/components/SignupForm";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div
        className="relative flex flex-none flex-col justify-between overflow-hidden px-7 py-9 text-white md:w-[44%] md:px-14 md:py-13"
        style={{
          background: "radial-gradient(120% 130% at 15% 0%, #2C3652, var(--ink) 55%)",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[200px] -top-[180px] h-[520px] w-[520px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(232,162,61,0.16), transparent 70%)",
          }}
        />

        <div className="relative z-10 font-display text-xl font-bold">
          Zurynn<span className="text-waypoint">.</span>
        </div>

        <div className="relative z-10 max-w-[360px]">
          <h1 className="mb-3.5 font-display text-[38px] font-semibold leading-[1.12]">
            Plan it like a parent.
            <br />
            Play it like an adventure.
          </h1>
          <p className="text-[15px] leading-[1.6] text-[#AEB7C8]">
            One dashboard for you, a whole world for them — built from real Ontario curriculum
            expectations.
          </p>
        </div>

        <div className="relative z-10 text-[12.5px] text-[#7E88A0]">
          No ads · Nothing about your kids for sale · Ever
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-paper px-8 py-12">
        <div className="w-full max-w-[380px]">
          <h2 className="mb-2 font-display text-[27px] font-semibold">
            Start your family&apos;s Zurynn
          </h2>
          <p className="mb-8 text-sm leading-relaxed text-slate">
            Create your parent account — you&apos;ll add each child&apos;s profile next.
          </p>

          <SignupForm />

          <p className="mt-8 text-center text-[13.5px] text-slate">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-waypoint hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
